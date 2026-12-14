import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { AuthService } from './AuthService';
import { AppDataSource } from '../config/data-source';
import { User } from '../models';
import { UPLOADS_ROOT } from '../controllers/UploadController';

interface TelegramLoginSession {
  sessionId: string;
  status: 'PENDING' | 'APPROVED' | 'EXPIRED';
  createdAt: number;
  expiresAt: number;
  user?: User;
  token?: string;
}

const SESSION_TTL_MS = 5 * 60 * 1000; // 5 minutes
const SKIP_PHONE_TEXT = 'Skip & Login Without Phone';

const sessions = new Map<string, TelegramLoginSession>();
const chatPendingSession = new Map<number, string>();
const authService = new AuthService();

let pollingActive = false;
let updateOffset = 0;

const getBotToken = (): string => process.env.TELEGRAM_BOT_TOKEN || '';
const getBotUsername = (): string => process.env.TELEGRAM_BOT_USERNAME || 'salonauthbot';

const cleanupExpiredSessions = () => {
  const now = Date.now();
  for (const [key, session] of sessions.entries()) {
    if (session.expiresAt < now) {
      sessions.delete(key);
    }
  }
  for (const [chatId, sid] of chatPendingSession.entries()) {
    if (!sessions.has(sid)) {
      chatPendingSession.delete(chatId);
    }
  }
};

const sendTelegramMessage = async (
  chatId: number | string,
  text: string,
  replyMarkup?: Record<string, any>
): Promise<void> => {
  const token = getBotToken();
  if (!token) return;

  try {
    const body: Record<string, any> = {
      chat_id: chatId,
      text,
    };
    if (replyMarkup) {
      body.reply_markup = replyMarkup;
    }

    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (err) {
    console.warn('Telegram sendMessage failed:', err);
  }
};

/**
 * Download the user's Telegram profile photo on the backend and save it to
 * `backend/uploads/avatars/` so it never expires and never leaks the bot token.
 */
const downloadTelegramAvatar = async (userId: number): Promise<string | undefined> => {
  const token = getBotToken();
  if (!token) return undefined;

  try {
    const photosRes = await fetch(
      `https://api.telegram.org/bot${token}/getUserProfilePhotos?user_id=${userId}&limit=1`
    );
    const photosJson: any = await photosRes.json();
    const photoSizes = photosJson?.result?.photos?.[0];
    if (!Array.isArray(photoSizes) || photoSizes.length === 0) return undefined;

    const bestPhoto = photoSizes[photoSizes.length - 1];
    const fileRes = await fetch(
      `https://api.telegram.org/bot${token}/getFile?file_id=${encodeURIComponent(bestPhoto.file_id)}`
    );
    const fileJson: any = await fileRes.json();
    const filePath: string | undefined = fileJson?.result?.file_path;
    if (!filePath) return undefined;

    const imageRes = await fetch(`https://api.telegram.org/file/bot${token}/${filePath}`);
    if (!imageRes.ok) return undefined;

    const arrayBuffer = await imageRes.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    if (buffer.length === 0) return undefined;

    const extMatch = path.extname(filePath).toLowerCase();
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(extMatch) ? extMatch : '.jpg';
    const avatarsDir = path.join(UPLOADS_ROOT, 'avatars');
    await fs.mkdir(avatarsDir, { recursive: true });

    const filename = `tg-${userId}-${Date.now()}${safeExt}`;
    await fs.writeFile(path.join(avatarsDir, filename), buffer);

    return `/uploads/avatars/${filename}`;
  } catch (err) {
    console.warn('Could not download Telegram avatar:', err);
    return undefined;
  }
};

const normalizePhone = (raw?: string): string | undefined => {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  return trimmed.startsWith('+') ? trimmed : `+${trimmed}`;
};

const completeTelegramSession = async (
  chatId: number,
  sessionId: string,
  from: any,
  phone?: string
): Promise<void> => {
  cleanupExpiredSessions();
  const session = sessions.get(sessionId);

  if (!session || session.expiresAt < Date.now()) {
    chatPendingSession.delete(chatId);
    await sendTelegramMessage(
      chatId,
      '⚠️ This login session has expired. Please click "Login with Telegram" on the Tiki Tiki website to try again.',
      { remove_keyboard: true }
    );
    return;
  }

  if (session.status === 'APPROVED') {
    chatPendingSession.delete(chatId);
    await sendTelegramMessage(
      chatId,
      '✅ You are already signed in! Return to your browser to continue.',
      { remove_keyboard: true }
    );
    return;
  }

  try {
    const localAvatarUrl = await downloadTelegramAvatar(from.id);
    const authResult = await authService.loginWithTelegram({
      id: from.id,
      first_name: from.first_name,
      last_name: from.last_name,
      username: from.username,
      phone: normalizePhone(phone),
      photo_url: localAvatarUrl,
      trustedBotAuth: true,
    });

    session.status = 'APPROVED';
    session.user = authResult.user;
    session.token = authResult.token;
    sessions.set(sessionId, session);
    chatPendingSession.delete(chatId);

    const displayName = authResult.user.name || from.first_name || 'Guest';
    const phoneNote = authResult.user.phone ? `\n📱 Phone: ${authResult.user.phone}` : '';

    await sendTelegramMessage(
      chatId,
      `✅ Login confirmed!\n\nWelcome to Tiki Tiki Beauty Salon, ${displayName}.${phoneNote}\nYou can return to your browser now — you are signed in.`,
      { remove_keyboard: true }
    );
  } catch (err: any) {
    console.error('Telegram bot login error:', err);
    chatPendingSession.delete(chatId);
    await sendTelegramMessage(
      chatId,
      '❌ Could not complete login right now. Please try again from the Tiki Tiki website.',
      { remove_keyboard: true }
    );
  }
};

const handleIncomingMessage = async (message: any): Promise<void> => {
  const from = message?.from;
  const chatId: number | undefined = message?.chat?.id;
  if (!from?.id || !chatId) return;

  // 1. Handle shared contact (phone number)
  if (message.contact) {
    const pendingSid = chatPendingSession.get(chatId);
    if (!pendingSid) {
      await sendTelegramMessage(
        chatId,
        'ℹ️ No active login session found. Please click "Login with Telegram" on the Tiki Tiki website first.',
        { remove_keyboard: true }
      );
      return;
    }

    // Security check: ensure the user shared their own contact
    if (message.contact.user_id && Number(message.contact.user_id) !== Number(from.id)) {
      await sendTelegramMessage(
        chatId,
        '⚠️ Please use the "Share Phone Number" button to share your own phone number.'
      );
      return;
    }

    await completeTelegramSession(chatId, pendingSid, from, message.contact.phone_number);
    return;
  }

  const text: string = typeof message?.text === 'string' ? message.text.trim() : '';
  if (!text) return;

  // 2. Handle "Skip & Login Without Phone"
  if (text === SKIP_PHONE_TEXT) {
    const pendingSid = chatPendingSession.get(chatId);
    if (pendingSid) {
      await completeTelegramSession(chatId, pendingSid, from, undefined);
    }
    return;
  }

  // 3. Handle /start command
  if (!text.startsWith('/start')) return;

  const parts = text.split(/\s+/);
  const startParam = parts[1] || '';

  if (startParam.startsWith('login_')) {
    const sessionId = startParam.slice('login_'.length);
    cleanupExpiredSessions();

    const session = sessions.get(sessionId);
    if (!session || session.expiresAt < Date.now()) {
      await sendTelegramMessage(
        chatId,
        '⚠️ This login session has expired. Please click "Login with Telegram" on the Tiki Tiki website to try again.',
        { remove_keyboard: true }
      );
      return;
    }

    // If this Telegram user already has a phone number saved in DB, log in immediately
    const userRepo = AppDataSource.getRepository(User);
    const existingUser = await userRepo.findOne({
      where: { telegramId: String(from.id) },
    });

    if (existingUser?.phone) {
      await completeTelegramSession(chatId, sessionId, from, existingUser.phone);
      return;
    }

    // Otherwise ask for 1-tap phone number share (with optional Skip)
    chatPendingSession.set(chatId, sessionId);
    await sendTelegramMessage(
      chatId,
      '👋 Almost done!\n\nTap the button below to share your phone number and complete your Tiki Tiki Salon login (or tap Skip).',
      {
        keyboard: [
          [{ text: '📱 Share Phone Number & Confirm Login', request_contact: true }],
          [{ text: SKIP_PHONE_TEXT }],
        ],
        resize_keyboard: true,
        one_time_keyboard: true,
      }
    );
    return;
  }

  // Plain /start without a login session parameter
  const name = [from.first_name, from.last_name].filter(Boolean).join(' ') || 'there';
  await sendTelegramMessage(
    chatId,
    `👋 Hello ${name}!\n\nWelcome to Tiki Tiki Beauty Salon Bot.\nTo sign in, click "Login with Telegram" on the Tiki Tiki website and press START here.`
  );
};

const pollLoop = async (): Promise<void> => {
  const token = getBotToken();
  if (!token) return;

  try {
    await fetch(`https://api.telegram.org/bot${token}/deleteWebhook`);
  } catch {
    // Ignore transient errors
  }

  while (pollingActive) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 30000);

      const res = await fetch(
        `https://api.telegram.org/bot${token}/getUpdates?timeout=20&offset=${updateOffset}&allowed_updates=${encodeURIComponent(JSON.stringify(['message']))}`,
        { signal: controller.signal }
      );
      clearTimeout(timer);

      const data: any = await res.json();
      if (data?.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          if (typeof update.update_id === 'number') {
            updateOffset = Math.max(updateOffset, update.update_id + 1);
          }
          if (update.message) {
            await handleIncomingMessage(update.message);
          }
        }
      } else if (data?.error_code === 409) {
        await new Promise((r) => setTimeout(r, 5000));
      } else {
        await new Promise((r) => setTimeout(r, 3000));
      }
    } catch {
      await new Promise((r) => setTimeout(r, 4000));
    }
  }
};

export const TelegramBotService = {
  createLoginSession() {
    cleanupExpiredSessions();
    const sessionId = crypto.randomBytes(12).toString('hex');
    const now = Date.now();
    const expiresAt = now + SESSION_TTL_MS;

    sessions.set(sessionId, {
      sessionId,
      status: 'PENDING',
      createdAt: now,
      expiresAt,
    });

    const botUsername = getBotUsername();
    return {
      sessionId,
      botUsername,
      deepLink: `https://t.me/${botUsername}?start=login_${sessionId}`,
      expiresAt,
    };
  },

  getLoginSession(sessionId: string) {
    cleanupExpiredSessions();
    const session = sessions.get(sessionId);
    if (!session || session.expiresAt < Date.now()) {
      return { status: 'EXPIRED' as const };
    }

    if (session.status === 'APPROVED') {
      const payload = {
        status: 'APPROVED' as const,
        user: session.user,
        token: session.token,
      };
      sessions.delete(sessionId);
      return payload;
    }

    return { status: 'PENDING' as const };
  },

  startPolling() {
    if (pollingActive) return;
    if (!getBotToken()) {
      console.warn('⚠️ TELEGRAM_BOT_TOKEN not set — Telegram bot login polling disabled.');
      return;
    }
    pollingActive = true;
    console.log(`🤖 Telegram Bot Auth polling started for @${getBotUsername()}`);
    void pollLoop();
  },
};
