export default function setupAuthMock(mock) {
  mock.onPost(/auth\/login/).reply(200, {
    data: {
      tokens: {
        accessToken: 'mock-access-token'
      },
      user: {
        id: 1,
        firstName: 'Mock',
        lastName: 'User',
        email: 'user@mock.com',
        role: { name: 'ADMIN' }
      }
    },
    message: 'Login successful'
  });

  mock.onPost(/auth\/telegram-login/).reply((config) => {
    try {
      const tgData = JSON.parse(config.data || '{}');
      const fullName = [tgData.first_name, tgData.last_name].filter(Boolean).join(' ') || tgData.username || 'Telegram User';
      const email = tgData.username ? `${tgData.username}@telegram.org` : `tg_${tgData.id || 'user'}@telegram.org`;
      const avatar = tgData.photo_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80';

      return [200, {
        success: true,
        message: 'Telegram login successful',
        data: {
          tokens: {
            accessToken: 'mock-telegram-token-' + (tgData.id || Date.now())
          },
          user: {
            id: tgData.id || 888,
            firstName: tgData.first_name || 'Telegram',
            lastName: tgData.last_name || 'User',
            name: fullName,
            email,
            avatar,
            telegramId: String(tgData.id || '888'),
            telegramUsername: tgData.username,
            role: { name: 'CUSTOMER' }
          }
        }
      }];
    } catch {
      return [200, {
        success: true,
        message: 'Telegram login successful',
        data: {
          tokens: {
            accessToken: 'mock-telegram-token'
          },
          user: {
            id: 888,
            firstName: 'Telegram',
            lastName: 'User',
            name: 'Telegram User',
            email: 'telegram_user@telegram.org',
            role: { name: 'CUSTOMER' }
          }
        }
      }];
    }
  });

  mock.onGet(/auth\/profile/).reply(200, {
    user: {
      id: 1,
      firstName: 'Mock',
      lastName: 'User',
      email: 'user@mock.com',
      role: { name: 'ADMIN' }
    }
  });

  mock.onPost(/auth\/refresh-token/).reply(200, {
    user: {
      accessToken: 'new-mock-access-token'
    }
  });

  mock.onPost(/auth\/logout/).reply(200, {
    message: 'Logout successful'
  });
}
