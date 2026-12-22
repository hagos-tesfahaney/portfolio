const { z } = require('zod');

const nullableYear = z.preprocess(
  (val) => (val === '' || val === null || val === undefined ? null : val),
  z.coerce.number().int().min(1980).max(2100).nullable().optional()
);

const nullableDate = z.preprocess(
  (val) => (val === '' || val === null || val === undefined ? null : val),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format.').nullable().optional()
);

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const httpUrlPattern = /^https?:\/\/.+/i;
const phonePattern = /^[+\d()\s-]{7,20}$/;

const updateSettingsSchema = z
  .record(
    z.string().trim().min(1).max(100),
    z.union([z.string(), z.boolean(), z.number(), z.null()])
  )
  .refine((obj) => Object.keys(obj).length > 0, 'Provide at least one setting to update.')
  .superRefine((obj, ctx) => {
    const email = typeof obj.contact_email === 'string' ? obj.contact_email.trim() : '';
    if (email && !emailPattern.test(email)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['contact_email'],
        message: 'Contact email must be a valid email address.',
      });
    }

    const phone = typeof obj.contact_phone === 'string' ? obj.contact_phone.trim() : '';
    if (phone && !phonePattern.test(phone)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['contact_phone'],
        message: 'Contact phone must contain 7–20 valid phone characters.',
      });
    }

    for (const key of ['github_url', 'linkedin_url', 'twitter_url']) {
      const value = typeof obj[key] === 'string' ? obj[key].trim() : '';
      if (value && !httpUrlPattern.test(value)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [key],
          message: `${key.replace('_url', '').replace(/^./, (c) => c.toUpperCase())} URL must start with http:// or https://.`,
        });
      }
    }
  });

const idParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid ID.'),
});

const baseExperienceSchema = z.object({
  role: z.string().trim().min(2, 'Role must be at least 2 characters.').max(140),
  company: z.string().trim().min(2, 'Company must be at least 2 characters.').max(140),
  location: z.string().trim().max(140).optional().default('Remote'),
  employment_type: z.string().trim().max(60).optional().default('Full-time'),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format.'),
  end_date: nullableDate,
  is_current: z.coerce.boolean().optional().default(false),
  description: z.string().trim().min(5, 'Description must be at least 5 characters.'),
  highlights: z.array(z.string().trim().min(1)).optional().default([]),
  sort_order: z.coerce.number().int().optional().default(0),
});

const experienceSchema = baseExperienceSchema.refine(
  (data) => data.is_current || !data.end_date || data.end_date >= data.start_date,
  {
    message: 'End date cannot be earlier than start date.',
    path: ['end_date'],
  }
);

const updateExperienceSchema = baseExperienceSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  'Provide at least one field to update.'
);

const baseEducationSchema = z.object({
  degree: z.string().trim().min(2, 'Program title must be at least 2 characters.').max(160),
  institution: z.string().trim().min(2, 'Institution must be at least 2 characters.').max(180),
  location: z.string().trim().max(140).optional().default(''),
  field_of_study: z.string().trim().max(160).optional().default(''),
  start_date: nullableDate,
  end_date: nullableDate,
  start_year: nullableYear,
  end_year: nullableYear,
  grade: z.string().trim().max(60).optional().nullable(),
  description: z.string().trim().max(4000).optional().nullable(),
  sort_order: z.coerce.number().int().optional().default(0),
});

const educationSchema = baseEducationSchema
  .refine((data) => Boolean(data.start_date || data.start_year), {
    message: 'Provide a start date.',
    path: ['start_date'],
  })
  .refine((data) => !data.start_date || !data.end_date || data.end_date >= data.start_date, {
    message: 'End date cannot be earlier than start date.',
    path: ['end_date'],
  });

const updateEducationSchema = baseEducationSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  'Provide at least one field to update.'
);

const aboutProfileSchema = z
  .object({
    greeting: z.string().trim().min(1).max(120).optional(),
    full_name: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(120).optional(),
    hero_badge_text: z.string().trim().max(160).optional(),
    headline_prefix: z.string().trim().max(180).optional(),
    headline_highlight: z.string().trim().max(120).optional(),
    short_bio: z
      .string()
      .trim()
      .min(10, 'Short hero bio must be at least 10 characters.')
      .max(400, 'Short hero bio must be 400 characters or fewer.')
      .optional(),
    about_heading: z.string().trim().max(180).optional(),
    about_summary: z.string().trim().optional(),
    extended_bio: z.string().trim().max(5000).optional().nullable(),
    profile_image_url: z.string().trim().max(500).optional().nullable(),
    location: z.string().trim().max(160).optional().nullable(),
    years_experience: z.coerce.number().int().min(0).max(60).optional(),
    projects_completed: z.coerce.number().int().min(0).max(1000).optional(),
    technologies_used: z.coerce.number().int().min(0).max(500).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one profile field to update.');

const focusAreaSchema = z.object({
  title: z.string().trim().min(2).max(100),
  description: z.string().trim().max(300).optional().default(''),
  icon: z.string().trim().max(60).optional().default('Laptop'),
  sort_order: z.coerce.number().int().optional().default(0),
  is_active: z.coerce.boolean().optional().default(true),
});

const updateFocusAreaSchema = focusAreaSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  'Provide at least one field to update.'
);

module.exports = {
  updateSettingsSchema,
  idParamSchema,
  experienceSchema,
  updateExperienceSchema,
  educationSchema,
  updateEducationSchema,
  aboutProfileSchema,
  focusAreaSchema,
  updateFocusAreaSchema,
};
