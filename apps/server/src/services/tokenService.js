import { getRedis } from '../config/redis.js';
import { generateAccessToken, generateRefreshToken } from '../utils/generateTokens.js';

const REFRESH_TOKEN_PREFIX = 'refresh_token:';
const BLACKLIST_PREFIX = 'blacklist:';

export const createTokenPair = async (userId) => {
  const accessToken = generateAccessToken(userId);
  const refreshToken = generateRefreshToken(userId);

  const redis = getRedis();
  await redis.setex(
    REFRESH_TOKEN_PREFIX + refreshToken,
    7 * 24 * 60 * 60,
    userId.toString()
  );

  return { accessToken, refreshToken };
};

export const validateRefreshToken = async (refreshToken) => {
  const redis = getRedis();
  const userId = await redis.get(REFRESH_TOKEN_PREFIX + refreshToken);
  return userId;
};

export const revokeRefreshToken = async (refreshToken) => {
  const redis = getRedis();
  await redis.del(REFRESH_TOKEN_PREFIX + refreshToken);
};

export const revokeAllUserTokens = async (userId) => {
  const redis = getRedis();
  const keys = await redis.keys(REFRESH_TOKEN_PREFIX + '*');
  
  for (const key of keys) {
    const storedUserId = await redis.get(key);
    if (storedUserId === userId.toString()) {
      await redis.del(key);
    }
  }
};

export const blacklistToken = async (token, expiresInSeconds) => {
  const redis = getRedis();
  await redis.setex(BLACKLIST_PREFIX + token, expiresInSeconds, 'true');
};

export const isTokenBlacklisted = async (token) => {
  const redis = getRedis();
  const result = await redis.get(BLACKLIST_PREFIX + token);
  return result === 'true';
};

export const setTokenCookies = (res, accessToken, refreshToken) => {
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 15 * 60 * 1000,
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/api/v1/auth/refresh',
  });
};

export const clearTokenCookies = (res) => {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken', { path: '/api/v1/auth/refresh' });
};
