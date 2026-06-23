import { sendEmail } from '../config/mail.js';

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

export const sendVerificationEmail = async (user, token) => {
  const verifyUrl = CLIENT_URL + '/verify-email?token=' + token;

  const html =
    '<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">' +
    '<h1 style="color: #7C3AED;">Welcome to AnonDrop!</h1>' +
    '<p>Hi ' + (user.displayName || user.username) + ',</p>' +
    '<p>Thanks for signing up! Please verify your email address.</p>' +
    '<a href="' + verifyUrl + '" style="display: inline-block; background: #7C3AED; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; margin: 16px 0;">Verify Email</a>' +
    '<p style="color: #666; font-size: 14px;">This link expires in 24 hours.</p>' +
    '</div>';

  return sendEmail({
    to: user.email,
    subject: 'Verify your AnonDrop email',
    html,
    text: 'Verify your email: ' + verifyUrl,
  });
};

export const sendPasswordResetEmail = async (user, token) => {
  const resetUrl = CLIENT_URL + '/reset-password?token=' + token;

  const html =
    '<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">' +
    '<h1 style="color: #7C3AED;">Reset Your Password</h1>' +
    '<p>Hi ' + (user.displayName || user.username) + ',</p>' +
    '<p>Click the button below to reset your password.</p>' +
    '<a href="' + resetUrl + '" style="display: inline-block; background: #7C3AED; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; margin: 16px 0;">Reset Password</a>' +
    '<p style="color: #666; font-size: 14px;">This link expires in 1 hour.</p>' +
    '</div>';

  return sendEmail({
    to: user.email,
    subject: 'Reset your AnonDrop password',
    html,
    text: 'Reset your password: ' + resetUrl,
  });
};

export const sendNewMessageNotification = async (user) => {
  if (!user.notifPrefs?.email) return;

  const dashboardUrl = CLIENT_URL + '/dashboard';

  const html =
    '<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">' +
    '<h1 style="color: #7C3AED;">New Anonymous Message!</h1>' +
    '<p>Hi ' + (user.displayName || user.username) + ',</p>' +
    '<p>You have received a new anonymous message!</p>' +
    '<a href="' + dashboardUrl + '" style="display: inline-block; background: #7C3AED; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; margin: 16px 0;">View Message</a>' +
    '</div>';

  return sendEmail({
    to: user.email,
    subject: 'New anonymous message on AnonDrop',
    html,
    text: 'You have a new message! View it at: ' + dashboardUrl,
  });
};
