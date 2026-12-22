const { z } = require('zod');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid skill ID.'),
});

const createSkillSchema = z.object({
  name: z.string().trim().min(1, 'Skill name is required.').max(80),
  category: z.enum(['Frontend', 'Backend', 'AI & Data', 'Database', 'Tools']).default('Frontend'),
  description: z.string().trim().max(300).optional().default(''),
  proficiency: z.coerce.number().int().min(1).max(100).default(80),
  icon: z.string().trim().max(80).optional().default('Code2'),
  is_featured_hero: z.coerce.boolean().optional().default(false),
  sort_order: z.coerce.number().int().optional().default(0),
});

const updateSkillSchema = createSkillSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  'Provide at least one field to update.'
);

const skillQuerySchema = z.object({
  category: z.enum(['Frontend', 'Backend', 'AI & Data', 'Database', 'Tools', 'All']).optional(),
  featuredHero: z.enum(['true', 'false']).optional(),
});

module.exports = {
  idParamSchema,
  createSkillSchema,
  updateSkillSchema,
  skillQuerySchema,
};
