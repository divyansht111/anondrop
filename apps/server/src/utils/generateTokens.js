import jwt from 'jsonwebtoken';

export const generateAccessToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
  });
};

export const generateRefreshToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d',
  });
};

export const generateVerifyToken = (userId) => {
  return jwt.sign({ userId, type: 'email-verify' }, process.env.JWT_VERIFY_SECRET, {
    expiresIn: process.env.JWT_VERIFY_EXPIRES || '24h',
  });
};

export const generateResetToken = (userId) => {
  return jwt.sign({ userId, type: 'password-reset' }, process.env.JWT_VERIFY_SECRET, {
    expiresIn: '1h',
  });
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
};

export const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};

export const verifyVerifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_VERIFY_SECRET);
};
