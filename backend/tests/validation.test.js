const test = require('node:test');
const assert = require('node:assert/strict');

const { loginSchema, changePasswordSchema } = require('../src/validations/auth.validation');
const { createProjectSchema, updateProjectSchema } = require('../src/validations/project.validation');
const { createSkillSchema } = require('../src/validations/skill.validation');
const { submitContactSchema } = require('../src/validations/contact.validation');
const {
  educationSchema,
  updateEducationSchema,
  updateExperienceSchema,
  aboutProfileSchema,
  updateSettingsSchema,
} = require('../src/validations/settings.validation');
const uploadService = require('../src/services/upload.service');
const authService = require('../src/services/auth.service');
const ApiError = require('../src/utils/ApiError');

test('auth loginSchema validates valid credentials and rejects bad email', () => {
  const good = loginSchema.safeParse({ email: 'admin@hagos.dev', password: 'password123' });
  assert.equal(good.success, true);

  const bad = loginSchema.safeParse({ email: 'not-an-email', password: '123' });
  assert.equal(bad.success, false);
  assert.ok(bad.error.issues.length >= 2);
});

test('auth changePassword rejects reusing the current password', async () => {
  await assert.rejects(
    () =>
      authService.changePassword(1, {
        currentPassword: 'SamePassword123!',
        newPassword: 'SamePassword123!',
      }),
    (err) => err instanceof ApiError && err.statusCode === 400
  );
  assert.equal(
    changePasswordSchema.safeParse({ currentPassword: 'old', newPassword: 'newpassword123' })
      .success,
    true
  );
});

test('project createProjectSchema requires title, descriptions, and tech_stack', () => {
  const valid = createProjectSchema.safeParse({
    title: 'Portfolio API',
    short_description: 'Layered Express & MySQL backend architecture.',
    full_description: 'Complete portfolio backend with auth, uploads, and validation.',
    category: 'Backend',
    tech_stack: ['Node.js', 'Express', 'MySQL'],
    is_featured: true,
  });
  assert.equal(valid.success, true);

  const invalid = createProjectSchema.safeParse({
    title: 'X',
    short_description: 'Too short',
    full_description: 'Short',
    tech_stack: [],
  });
  assert.equal(invalid.success, false);

  assert.equal(updateProjectSchema.safeParse({}).success, false);
});

test('skill createSkillSchema supports description and bounds proficiency', () => {
  const valid = createSkillSchema.safeParse({
    name: 'React',
    category: 'Frontend',
    description: 'Functional components, hooks, state & props.',
    proficiency: 95,
  });
  assert.equal(valid.success, true);
  assert.equal(valid.data.description, 'Functional components, hooks, state & props.');

  assert.equal(
    createSkillSchema.safeParse({ name: 'React', category: 'Frontend', proficiency: 150 }).success,
    false
  );
});

test('education & experience schemas handle empty end_date/end_year and reject empty updates', () => {
  const edu = educationSchema.safeParse({
    degree: 'B.Sc. Computer Science',
    institution: 'Addis Ababa University',
    start_date: '2022-10-15',
    end_date: '',
  });
  assert.equal(edu.success, true);
  assert.equal(edu.data.start_date, '2022-10-15');
  assert.equal(edu.data.end_date, null);

  const legacyEdu = educationSchema.safeParse({
    degree: 'Bootcamp',
    institution: 'Evangadi Tech',
    start_year: 2022,
    end_year: '',
  });
  assert.equal(legacyEdu.success, true);
  assert.equal(legacyEdu.data.end_year, null);

  const badEduDateOrder = educationSchema.safeParse({
    degree: 'Bootcamp',
    institution: 'Evangadi Tech',
    start_date: '2024-06-01',
    end_date: '2024-01-01',
  });
  assert.equal(badEduDateOrder.success, false);

  assert.equal(updateEducationSchema.safeParse({}).success, false);
  assert.equal(updateExperienceSchema.safeParse({}).success, false);
  assert.equal(aboutProfileSchema.safeParse({}).success, false);
});

test('updateSettingsSchema allows string, boolean, number, and null values', () => {
  assert.equal(
    updateSettingsSchema.safeParse({ contact_phone: '+251975562230', twitter_url: null }).success,
    true
  );
  assert.equal(updateSettingsSchema.safeParse({ contact_email: 'not-an-email' }).success, false);
  assert.equal(updateSettingsSchema.safeParse({ github_url: 'not-a-url' }).success, false);
  assert.equal(updateSettingsSchema.safeParse({}).success, false);
});

test('contact submitContactSchema rejects short message and invalid email', () => {
  const good = submitContactSchema.safeParse({
    name: 'Dawit Bekele',
    email: 'dawit@example.com',
    subject: 'Project Inquiry',
    message: 'Hi Hagos, I would love to collaborate on a full-stack web product.',
  });
  assert.equal(good.success, true);

  const bad = submitContactSchema.safeParse({
    name: 'D',
    email: 'bad',
    subject: 'Hi',
    message: 'Short',
  });
  assert.equal(bad.success, false);
});

test('uploadService resolves safe upload paths and ignores non-upload paths', async () => {
  assert.equal(uploadService.buildPublicUrl('abc.png'), '/uploads/abc.png');
  assert.ok(uploadService.resolveUploadedFilePath('/uploads/resume.pdf')?.endsWith('resume.pdf'));
  assert.equal(uploadService.resolveUploadedFilePath('/images/hagos-portrait.jpg'), null);
  assert.equal(await uploadService.deleteUploadedFile('/images/hagos-portrait.jpg'), false);
  assert.equal(await uploadService.deleteUploadedFile(null), false);
});

test('ApiError carries statusCode and operational flag', () => {
  const err = new ApiError(404, 'Not found');
  assert.equal(err.statusCode, 404);
  assert.equal(err.message, 'Not found');
  assert.equal(err.isOperational, true);
});
