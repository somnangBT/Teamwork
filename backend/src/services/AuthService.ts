import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../config/data-source';
import { User, Role, RoleType } from '../models';

export class AuthService {
  private userRepository = AppDataSource.getRepository(User);
  private roleRepository = AppDataSource.getRepository(Role);

  // Initialize roles if they don't exist
  async seedRoles(): Promise<void> {
    const roles = [RoleType.ADMIN, RoleType.SPECIALIST, RoleType.CUSTOMER];
    for (const roleName of roles) {
      const exists = await this.roleRepository.findOne({ where: { name: roleName } });
      if (!exists) {
        const role = this.roleRepository.create({
          name: roleName,
          description: `Default ${roleName} role`,
        });
        await this.roleRepository.save(role);
      }
    }
  }

  async register(data: {
    name: string;
    email: string;
    password?: string;
    phone?: string;
    roleName?: RoleType;
    specialistRole?: string;
  }): Promise<{ user: User; token: string }> {
    const existing = await this.userRepository.findOne({ where: { email: data.email } });
    if (existing) {
      throw new Error('Email already registered');
    }

    const roleName = data.roleName || RoleType.CUSTOMER;
    let role = await this.roleRepository.findOne({ where: { name: roleName } });
    if (!role) {
      role = await this.roleRepository.save(
        this.roleRepository.create({ name: roleName, description: `${roleName} role` })
      );
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(data.password || 'password123', salt);

    const user = this.userRepository.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      phone: data.phone,
      roleId: role.id,
      role,
      specialistRole: data.specialistRole,
    });

    const savedUser = await this.userRepository.save(user);

    const token = this.generateToken(savedUser);
    delete savedUser.password;

    return { user: savedUser, token };
  }

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.email = :email', { email })
      .getOne();

    if (!user || !user.password) {
      throw new Error('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('Invalid email or password');
    }

    const token = this.generateToken(user);
    delete user.password;

    return { user, token };
  }

  async getProfile(userId: number): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { id: userId },
      relations: ['role', 'specialistServices', 'customerAppointments'],
    });
  }

  verifyTelegramAuth(telegramData: Record<string, any>, botToken: string): boolean {
    const { hash, ...dataToCheck } = telegramData;
    if (!hash) return false;

    // Check expiration (24h = 86400s)
    const now = Math.floor(Date.now() / 1000);
    if (dataToCheck.auth_date && now - Number(dataToCheck.auth_date) > 86400) {
      throw new Error('Telegram authentication data has expired');
    }

    const checkString = Object.keys(dataToCheck)
      .filter((key) => dataToCheck[key] !== undefined && dataToCheck[key] !== null && dataToCheck[key] !== '')
      .sort()
      .map((key) => `${key}=${dataToCheck[key]}`)
      .join('\n');

    const secretKey = crypto.createHash('sha256').update(botToken).digest();
    const calculatedHash = crypto.createHmac('sha256', secretKey).update(checkString).digest('hex');

    return calculatedHash === hash;
  }

  async loginWithTelegram(data: {
    id: number | string;
    first_name?: string;
    last_name?: string;
    username?: string;
    phone?: string;
    photo_url?: string;
    auth_date?: number;
    hash?: string;
    trustedBotAuth?: boolean;
  }): Promise<{ user: User; token: string }> {
    const botToken = process.env.TELEGRAM_BOT_TOKEN || '9297918091:AAGhbzIE3PvRu3NHB-6aDhe4xD_uMtWyVCE';

    // Verify Telegram HMAC signature (unless already verified directly via Bot API)
    if (data.hash) {
      const isValid = this.verifyTelegramAuth(data, botToken);
      if (!isValid) {
        throw new Error('Invalid Telegram authentication signature');
      }
    } else if (!data.trustedBotAuth && process.env.NODE_ENV === 'production') {
      throw new Error('Telegram authentication hash is required');
    }

    const tgIdStr = String(data.id);
    const emailCandidate = data.username ? `${data.username}@telegram.user` : `tg_${tgIdStr}@telegram.user`;

    let user = await this.userRepository.findOne({
      where: [{ telegramId: tgIdStr }, { email: emailCandidate }],
      relations: ['role'],
    });

    if (!user) {
      let customerRole = await this.roleRepository.findOne({ where: { name: RoleType.CUSTOMER } });
      if (!customerRole) {
        customerRole = await this.roleRepository.save(
          this.roleRepository.create({ name: RoleType.CUSTOMER, description: 'Customer role' })
        );
      }

      const fullName = [data.first_name, data.last_name].filter(Boolean).join(' ') || data.username || `User #${tgIdStr}`;

      const newUser = this.userRepository.create({
        name: fullName,
        email: emailCandidate,
        phone: data.phone,
        telegramId: tgIdStr,
        telegramUsername: data.username,
        avatar: data.photo_url,
        roleId: customerRole.id,
        role: customerRole,
        isActive: true,
      });

      user = await this.userRepository.save(newUser);
    } else {
      let changed = false;
      if (!user.telegramId) {
        user.telegramId = tgIdStr;
        changed = true;
      }
      if (data.username && user.telegramUsername !== data.username) {
        user.telegramUsername = data.username;
        changed = true;
      }
      if (data.phone && user.phone !== data.phone) {
        user.phone = data.phone;
        changed = true;
      }
      if (
        data.photo_url &&
        (!user.avatar || user.avatar.includes('api.telegram.org/file/bot'))
      ) {
        user.avatar = data.photo_url;
        changed = true;
      }
      if (changed) {
        user = await this.userRepository.save(user);
      }
    }

    const token = this.generateToken(user);
    delete user.password;

    return { user, token };
  }

  private generateToken(user: User): string {
    const secret = process.env.JWT_SECRET || 'salon_secret_key';
    const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

    return jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role?.name || RoleType.CUSTOMER,
      },
      secret,
      { expiresIn } as jwt.SignOptions
    );
  }
}
