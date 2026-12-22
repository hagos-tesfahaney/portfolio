const ApiError = require('../utils/ApiError');
const contactRepository = require('../repositories/contact.repository');
const emailService = require('./email.service');

async function submitMessage({ name, email, subject, message, ipAddress }) {
  const saved = await contactRepository.create({
    name,
    email,
    subject,
    message,
    ipAddress,
  });

  // Notify admin asynchronously without failing the inquiry if SMTP is unavailable
  emailService
    .sendContactNotification({ name, email, subject, message })
    .catch((err) => {
      console.warn('[MAIL] Notification failed:', err.message);
    });

  return saved;
}

async function listMessages(filters = {}) {
  const [messages, unreadCount] = await Promise.all([
    contactRepository.findAll(filters),
    contactRepository.countUnread(),
  ]);
  return { messages, unreadCount };
}

async function updateMessageStatus(id, status) {
  const existing = await contactRepository.findById(id);
  if (!existing) throw new ApiError(404, 'Contact message not found.');
  return contactRepository.updateStatus(id, status);
}

async function deleteMessage(id) {
  const deleted = await contactRepository.remove(id);
  if (!deleted) throw new ApiError(404, 'Contact message not found.');
  return { deleted: true };
}

module.exports = {
  submitMessage,
  listMessages,
  updateMessageStatus,
  deleteMessage,
};
