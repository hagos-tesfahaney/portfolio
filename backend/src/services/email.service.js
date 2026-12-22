const nodemailer = require('nodemailer');
const env = require('../../config/env');

let transporter = null;

function isConfigured() {
  return Boolean(env.smtp.host && env.smtp.user && env.smtp.pass && env.smtp.notifyTo);
}

function getTransporter() {
  if (!isConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }
  return transporter;
}

async function sendContactNotification({ name, email, subject, message }) {
  const mailer = getTransporter();
  if (!mailer) {
    return { sent: false, reason: 'SMTP not configured' };
  }

  const safeText = `New portfolio inquiry\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`;

  await mailer.sendMail({
    from: env.smtp.from,
    to: env.smtp.notifyTo,
    replyTo: email,
    subject: `[Portfolio Contact] ${subject}`,
    text: safeText,
  });

  return { sent: true };
}

module.exports = {
  isConfigured,
  sendContactNotification,
};
