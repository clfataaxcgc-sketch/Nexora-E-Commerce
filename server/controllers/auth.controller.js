import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import sendEmail from '../utils/sendEmail.js';
import env from '../config/env.js';
import {
  generateAccessToken,
  generateRefreshToken,
  setRefreshTokenCookie,
} from '../utils/generateTokens.js';

/**
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw ApiError.conflict('An account with this email already exists');
  }

  const user = await User.create({ name, email, password });

  // Best-effort: registration should still succeed even if the email
  // provider isn't configured yet (placeholder SMTP creds in dev).
  try {
    const rawToken = crypto.randomBytes(32).toString('hex');
    user.emailVerificationToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24h
    await user.save({ validateBeforeSave: false });

    const verifyUrl = `${env.frontendUrl}/verify-email/${rawToken}`;
    await sendEmail({
      to: user.email,
      subject: 'Verify your email',
      html: `<p>Welcome! Click <a href="${verifyUrl}">here</a> to verify your email. This link expires in 24 hours.</p>`,
    });
  } catch (err) {
    console.warn(`Verification email not sent (${err.message}) — check SMTP settings in .env`);
  }

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);
  setRefreshTokenCookie(res, refreshToken);

  new ApiResponse(201, 'Account created successfully', {
    user,
    accessToken,
  }).send(res);
});

/**
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (!user.isActive) {
    throw ApiError.forbidden('This account has been deactivated');
  }

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);
  setRefreshTokenCookie(res, refreshToken);

  new ApiResponse(200, 'Logged in successfully', {
    user,
    accessToken,
  }).send(res);
});

/**
 * @route   POST /api/auth/logout
 * @access  Private
 */
export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('refreshToken', { path: '/api/auth' });
  new ApiResponse(200, 'Logged out successfully').send(res);
});

/**
 * @route   POST /api/auth/refresh
 * @access  Public (requires valid refresh token cookie)
 */
export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;

  if (!token) {
    throw ApiError.unauthorized('No refresh token provided');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwt.refreshSecret);
  } catch (error) {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) {
    throw ApiError.unauthorized('User no longer exists or is deactivated');
  }

  const accessToken = generateAccessToken(user._id, user.role);

  new ApiResponse(200, 'Access token refreshed', { accessToken }).send(res);
});

/**
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = asyncHandler(async (req, res) => {
  new ApiResponse(200, 'Current user fetched', { user: req.user }).send(res);
});

/**
 * @route   GET /api/auth/verify-email/:token
 * @access  Public
 */
export const verifyEmail = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpires: { $gt: Date.now() },
  }).select('+emailVerificationToken +emailVerificationExpires');

  if (!user) throw ApiError.badRequest('Verification link is invalid or has expired');

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save({ validateBeforeSave: false });

  new ApiResponse(200, 'Email verified successfully').send(res);
});

/**
 * @route   POST /api/auth/forgot-password
 * @access  Public
 * Always responds with a generic success message, whether or not the
 * email exists — prevents leaking which emails have accounts.
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });

  if (user) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.passwordResetExpires = Date.now() + 60 * 60 * 1000; // 1h
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${env.frontendUrl}/reset-password/${rawToken}`;
    try {
      await sendEmail({
        to: user.email,
        subject: 'Reset your password',
        html: `<p>Click <a href="${resetUrl}">here</a> to reset your password. This link expires in 1 hour. If you didn't request this, ignore this email.</p>`,
      });
    } catch (err) {
      console.warn(`Password reset email not sent (${err.message}) — check SMTP settings in .env`);
    }
  }

  new ApiResponse(200, 'If that email exists, a reset link has been sent').send(res);
});

/**
 * @route   POST /api/auth/reset-password/:token
 * @access  Public
 */
export const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) throw ApiError.badRequest('Reset link is invalid or has expired');

  user.password = req.body.password; // re-hashed by the pre-save hook
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  new ApiResponse(200, 'Password reset successfully — please log in').send(res);
});
