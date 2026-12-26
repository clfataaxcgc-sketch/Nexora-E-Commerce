import jwt from 'jsonwebtoken';
import env from '../config/env.js';

/**
 * Generates a short-lived access token carrying the user id and role.
 * Sent to the client and used to authorize API requests.
 */
export const generateAccessToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn,
  });
};

/**
 * Generates a longer-lived refresh token used to obtain new access
 * tokens without forcing the user to log in again. Stored in an
 * HTTP-only cookie.
 */
export const generateRefreshToken = (userId) => {
  return jwt.sign({ id: userId }, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshExpiresIn,
  });
};

/**
 * Sets the refresh token as an HTTP-only, secure cookie on the response.
 */
export const setRefreshTokenCookie = (res, token) => {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/api/auth',
  });
};
