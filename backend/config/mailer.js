const nodemailer = require('nodemailer');

let cachedTransporter = null;

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;

  const user = process.env.SMTP_USER;
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  if (!user || !pass) {
    throw new Error('SMTP_USER and SMTP_PASS environment variables are not configured.');
  }

  const port = Number(process.env.SMTP_PORT || 465);
  cachedTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  return cachedTransporter;
}

/**
 * Sends a 6-digit password reset OTP email to the admin account.
 */
async function sendPasswordResetOtpEmail({ to, otp, fullName }) {
  const transporter = getTransporter();
  const from = process.env.SMTP_FROM || `SLV333 Admin <${process.env.SMTP_USER}>`;

  await transporter.sendMail({
    from,
    to,
    subject: 'SLV333 Admin Password Reset OTP',
    text: `Hello ${fullName || 'Admin'},\n\nYour SLV333 Admin password reset OTP is: ${otp}\nThis code expires in 10 minutes.\n\nIf you did not request this, please ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 20px; border: 1px solid #e6cca0; border-radius: 12px; background: #fffdf8; color: #3d0808;">
        <h2 style="margin: 0 0 12px; color: #750b0b;">SLV333 Admin Password Reset</h2>
        <p style="font-size: 14px; margin: 0 0 14px;">Hello ${fullName || 'Admin'},</p>
        <p style="font-size: 14px; margin: 0 0 16px;">Use the following 6-digit OTP to reset your admin password:</p>
        <div style="font-size: 26px; font-weight: 800; letter-spacing: 6px; text-align: center; padding: 12px; border-radius: 10px; background: #fff0d4; color: #750b0b; border: 1px solid #e6b85c; margin-bottom: 16px;">
          ${otp}
        </div>
        <p style="font-size: 12px; color: #7b604d; margin: 0;">This OTP is valid for 10 minutes. Do not share it with anyone.</p>
      </div>
    `,
  });
}

module.exports = {
  getTransporter,
  sendPasswordResetOtpEmail,
};
