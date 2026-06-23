import { User } from '../models/index.js';
import { createTokenPair, setTokenCookies, clearTokenCookies, validateRefreshToken, revokeRefreshToken, revokeAllUserTokens } from '../services/tokenService.js';
import { sendVerificationEmail, sendPasswordResetEmail } from '../services/mailService.js';
import { generateVerifyToken, generateResetToken, verifyVerifyToken } from '../utils/generateTokens.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const register = asyncHandler(async (req, res) => {
  const { username, email, password } = req.validatedBody;

  const existingUser = await User.findOne({
    $or: [{ email }, { username: username.toLowerCase() }],
  });

  if (existingUser) {
    if (existingUser.email === email) {
      throw ApiError.conflict('Email already registered');
    }
    throw ApiError.conflict('Username already taken');
  }

  const user = await User.create({
    username: username.toLowerCase(),
    email,
    passwordHash: password,
  });

  const verifyToken = generateVerifyToken(user._id);
  await sendVerificationEmail(user, verifyToken);

  const { accessToken, refreshToken } = await createTokenPair(user._id);
  setTokenCookies(res, accessToken, refreshToken);

  res.status(201).json(
    new ApiResponse(201, {
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        isVerified: user.isVerified,
      },
    }, 'Registration successful. Please check your email.')
  );
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validatedBody;

  const user = await User.findOne({ email }).select('+passwordHash');

  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const { accessToken, refreshToken } = await createTokenPair(user._id);
  setTokenCookies(res, accessToken, refreshToken);

  res.json(
    new ApiResponse(200, {
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        avatar: user.avatar,
        isVerified: user.isVerified,
        role: user.role,
      },
    }, 'Login successful')
  );
});

export const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;

  if (refreshToken) {
    await revokeRefreshToken(refreshToken);
  }

  clearTokenCookies(res);
  res.json(new ApiResponse(200, null, 'Logged out successfully'));
});

export const refresh = asyncHandler(async (req, res) => {
  const oldRefreshToken = req.cookies?.refreshToken;

  if (!oldRefreshToken) {
    throw ApiError.unauthorized('No refresh token provided');
  }

  const userId = await validateRefreshToken(oldRefreshToken);

  if (!userId) {
    clearTokenCookies(res);
    throw ApiError.unauthorized('Invalid refresh token');
  }

  const user = await User.findById(userId);
  if (!user) {
    clearTokenCookies(res);
    throw ApiError.unauthorized('User not found');
  }

  await revokeRefreshToken(oldRefreshToken);
  const { accessToken, refreshToken } = await createTokenPair(user._id);
  setTokenCookies(res, accessToken, refreshToken);

  res.json(new ApiResponse(200, { user }, 'Token refreshed'));
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body;

  if (!token) {
    throw ApiError.badRequest('Verification token required');
  }

  try {
    const decoded = verifyVerifyToken(token);

    if (decoded.type !== 'email-verify') {
      throw ApiError.badRequest('Invalid token type');
    }

    const user = await User.findByIdAndUpdate(
      decoded.userId,
      { isVerified: true },
      { new: true }
    );

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    res.json(new ApiResponse(200, { user }, 'Email verified successfully'));
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw ApiError.badRequest('Verification link has expired');
    }
    throw ApiError.badRequest('Invalid verification token');
  }
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.validatedBody;
  const user = await User.findOne({ email });

  if (user) {
    const resetToken = generateResetToken(user._id);
    await sendPasswordResetEmail(user, resetToken);
  }

  res.json(new ApiResponse(200, null, 'If an account exists, a reset link has been sent'));
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.validatedBody;

  try {
    const decoded = verifyVerifyToken(token);

    if (decoded.type !== 'password-reset') {
      throw ApiError.badRequest('Invalid token type');
    }

    const user = await User.findById(decoded.userId);

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    user.passwordHash = password;
    await user.save();
    await revokeAllUserTokens(user._id);

    res.json(new ApiResponse(200, null, 'Password reset successful'));
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw ApiError.badRequest('Reset link has expired');
    }
    throw ApiError.badRequest('Invalid reset token');
  }
});

export const googleCallback = asyncHandler(async (req, res) => {
  const user = req.user;
  const { accessToken, refreshToken } = await createTokenPair(user._id);
  setTokenCookies(res, accessToken, refreshToken);
  res.redirect(process.env.CLIENT_URL + '/dashboard');
});