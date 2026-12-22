const { z } = require('zod');

const urlOrEmpty = z
  .string()
  .trim()
  .refine(
    (val) => !val || val.startsWith('/') || /^https?:\/\//i.test(val),
    'Must be a valid http(s) URL or relative path.'
  )
  .optional()
  .nullable();

const idParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid project ID.'),
});

const createProjectSchema = z.object({
  title: z.string().trim().min(2, 'Title is required.').max(160),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens.')
    .max(180)
    .optional(),
  short_description: z.string().trim().min(10, 'Short description must be at least 10 characters.').max(320),
  full_description: z.string().trim().min(10, 'Full description must be at least 10 characters.'),
  category: z.enum(['Full-Stack', 'AI & ML', 'Backend', 'Frontend']).default('Full-Stack'),
  tech_stack: z.array(z.string().trim().min(1)).min(1, 'Include at least one technology.'),
  image_url: urlOrEmpty,
  live_url: urlOrEmpty,
  github_url: urlOrEmpty,
  highlights: z.array(z.string().trim().min(1)).optional().default([]),
  is_featured: z.coerce.boolean().optional().default(false),
  status: z.enum(['completed', 'in_progress', 'archived']).optional().default('completed'),
  sort_order: z.coerce.number().int().optional().default(0),
});

const updateProjectSchema = createProjectSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  'Provide at least one field to update.'
);

const projectQuerySchema = z.object({
  category: z.enum(['Full-Stack', 'AI & ML', 'Backend', 'Frontend', 'All']).optional(),
  featured: z.enum(['true', 'false']).optional(),
  status: z.enum(['completed', 'in_progress', 'archived']).optional(),
  search: z.string().trim().max(120).optional(),
});

module.exports = {
  idParamSchema,
  createProjectSchema,
  updateProjectSchema,
  projectQuerySchema,
};
