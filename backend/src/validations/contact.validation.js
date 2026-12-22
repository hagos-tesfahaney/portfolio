const { z } = require('zod');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid message ID.'),
});

const submitContactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Please enter your name (3–20 characters).')
    .max(20, 'Please enter your name (3–20 characters).'),
  email: z.string().trim().email('Please enter a valid email address.').max(190),
  subject: z.string().trim().min(3, 'Please provide a brief subject.').max(200),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(4000),
});

const updateMessageStatusSchema = z.object({
  status: z.enum(['unread', 'read', 'replied', 'archived']),
});

const contactQuerySchema = z.object({
  status: z.enum(['unread', 'read', 'replied', 'archived', 'all']).optional(),
});

module.exports = {
  idParamSchema,
  submitContactSchema,
  updateMessageStatusSchema,
  contactQuerySchema,
};
