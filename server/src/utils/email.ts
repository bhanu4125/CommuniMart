import nodemailer from 'nodemailer';

export const ensureEmailConfigured = (): void => {
  const required = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD', 'MAIL_FROM'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(`Password recovery email is not configured; missing ${missing.join(', ')}`);
  }
};

export const sendPasswordResetEmail = async (email: string, resetUrl: string): Promise<void> => {
  ensureEmailConfigured();
  const port = Number(process.env.SMTP_PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('SMTP_PORT must be a valid TCP port');
  }

  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD
    }
  });

  await transport.sendMail({
    from: process.env.MAIL_FROM,
    to: email,
    subject: 'Reset your CommuniMart password',
    text: `Use this link to reset your password. It expires in one hour:\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
    html: `<p>Use this link to reset your CommuniMart password. It expires in one hour:</p><p><a href="${resetUrl}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`
  });
};
