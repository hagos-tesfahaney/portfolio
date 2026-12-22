const { z } = require('zod');

const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

const registerAdminSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120),
  email: z.string().trim().email('Please provide a valid email address.').max(190),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128),
  role: z.enum(['admin', 'editor']).optional().default('editor'),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(128),
});

module.exports = {
  loginSchema,
  registerAdminSchema,
  changePasswordSchema,
};
