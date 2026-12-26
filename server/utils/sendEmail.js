import transporter from '../config/mailer.js';

/**
 * Sends an email via the configured SMTP transport. Callers should
 * treat failures as non-fatal where possible (e.g. don't fail
 * registration just because the verification email didn't send) —
 * see how it's used in auth.controller.js.
 */
const sendEmail = async ({ to, subject, html }) => {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || '"Electronics Store" <no-reply@example.com>',
    to,
    subject,
    html,
  });
};

export default sendEmail;
