const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/response');
const contactService = require('../services/contact.service');

const submit = asyncHandler(async (req, res) => {
  const ipAddress = req.ip || req.headers['x-forwarded-for'] || null;
  const saved = await contactService.submitMessage({
    ...req.body,
    ipAddress: typeof ipAddress === 'string' ? ipAddress.split(',')[0].trim() : null,
  });

  return sendResponse(res, {
    statusCode: 201,
    message: 'Thank you for reaching out! Your message has been received.',
    data: { id: saved.id, created_at: saved.created_at },
  });
});

const getAll = asyncHandler(async (req, res) => {
  const { messages, unreadCount } = await contactService.listMessages(req.query);
  return sendResponse(res, {
    message: 'Contact messages retrieved successfully.',
    data: messages,
    meta: { unreadCount, total: messages.length },
  });
});

const updateStatus = asyncHandler(async (req, res) => {
  const updated = await contactService.updateMessageStatus(req.params.id, req.body.status);
  return sendResponse(res, {
    message: 'Message status updated.',
    data: updated,
  });
});

const remove = asyncHandler(async (req, res) => {
  await contactService.deleteMessage(req.params.id);
  return sendResponse(res, {
    message: 'Message deleted.',
  });
});

module.exports = {
  submit,
  getAll,
  updateStatus,
  remove,
};
