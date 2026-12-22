const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HTTP_URL_REGEX = /^https?:\/\/.+/i;
const PHONE_REGEX = /^[+\d()\s-]{7,20}$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const text = (value) => String(value ?? '').trim();

function isValidHttpOrRelativeUrl(value) {
  const val = text(value);
  return !val || val.startsWith('/') || HTTP_URL_REGEX.test(val);
}

export function mapServerValidationErrors(err) {
  const errors = {};
  if (Array.isArray(err?.errors)) {
    for (const item of err.errors) {
      if (item?.field && item?.message && !errors[item.field]) {
        errors[item.field] = item.message;
      }
    }
  }
  return errors;
}

export function validateContactForm(form) {
  const errors = {};
  const name = text(form.name);
  const email = text(form.email);
  const subject = text(form.subject);
  const message = text(form.message);

  if (name.length < 3 || name.length > 20) {
    errors.name = 'Please enter your name (3–20 characters).';
  }
  if (!EMAIL_REGEX.test(email) || email.length > 190) {
    errors.email = 'Please enter a valid email address.';
  }
  if (subject.length < 3 || subject.length > 200) {
    errors.subject = 'Please provide a brief subject (3–200 characters).';
  }
  if (message.length < 10 || message.length > 4000) {
    errors.message = 'Message must be at least 10 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { name, email, subject, message },
  };
}

export function validateLoginForm(credentials) {
  const errors = {};
  const email = text(credentials.email);
  const password = String(credentials.password ?? '');

  if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { email, password },
  };
}

export function validateProjectForm(form) {
  const errors = {};
  const title = text(form.title);
  const short_description = text(form.short_description);
  const full_description = text(form.full_description);
  const techStack = text(form.tech_stack)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  const live_url = text(form.live_url);
  const github_url = text(form.github_url);

  if (title.length < 2 || title.length > 160) {
    errors.title = 'Title must be between 2 and 160 characters.';
  }
  if (short_description.length < 10 || short_description.length > 320) {
    errors.short_description = 'Short description must be 10–320 characters.';
  }
  if (full_description.length < 10) {
    errors.full_description = 'Full description must be at least 10 characters.';
  }
  if (techStack.length === 0) {
    errors.tech_stack = 'Include at least one technology (comma-separated).';
  }
  if (!isValidHttpOrRelativeUrl(live_url)) {
    errors.live_url = 'Live URL must start with http://, https://, or /.';
  }
  if (!isValidHttpOrRelativeUrl(github_url)) {
    errors.github_url = 'GitHub URL must start with http://, https://, or /.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      ...form,
      title,
      short_description,
      full_description,
      tech_stack: techStack,
      live_url,
      github_url,
    },
  };
}

export function validateSkillForm(form) {
  const errors = {};
  const name = text(form.name);
  const description = text(form.description);
  const proficiency = Number(form.proficiency);
  const icon = text(form.icon) || 'Code2';

  if (name.length < 1 || name.length > 80) {
    errors.name = 'Skill name is required (max 80 characters).';
  }
  if (description.length > 300) {
    errors.description = 'Description must be 300 characters or fewer.';
  }
  if (!Number.isInteger(proficiency) || proficiency < 1 || proficiency > 100) {
    errors.proficiency = 'Proficiency must be a whole number from 1 to 100.';
  }
  if (icon.length > 80) {
    errors.icon = 'Icon name must be 80 characters or fewer.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      ...form,
      name,
      description,
      proficiency,
      icon,
    },
  };
}

export function validateExperienceForm(form) {
  const errors = {};
  const role = text(form.role);
  const company = text(form.company);
  const start_date = text(form.start_date);
  const location = text(form.location) || 'Remote';
  const description = text(form.description);

  if (role.length < 2 || role.length > 140) {
    errors.role = 'Role must be 2–140 characters.';
  }
  if (company.length < 2 || company.length > 140) {
    errors.company = 'Company must be 2–140 characters.';
  }
  if (!ISO_DATE_REGEX.test(start_date)) {
    errors.start_date = 'Select a valid start date.';
  }
  if (location.length > 140) {
    errors.location = 'Location must be 140 characters or fewer.';
  }
  if (description.length < 5) {
    errors.description = 'Description must be at least 5 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      ...form,
      role,
      company,
      start_date,
      end_date: form.is_current ? null : text(form.end_date) || null,
      location,
      description,
    },
  };
}

export function validateEducationForm(form) {
  const errors = {};
  const degree = text(form.degree);
  const field_of_study = text(form.field_of_study);
  const institution = text(form.institution);
  const location = text(form.location);
  const start_date = text(form.start_date);
  const end_date = text(form.end_date);
  const grade = text(form.grade);
  const description = text(form.description);

  if (degree.length < 2 || degree.length > 160) {
    errors.degree = 'Program / degree title must be 2–160 characters.';
  }
  if (field_of_study.length > 160) {
    errors.field_of_study = 'Type / field must be 160 characters or fewer.';
  }
  if (institution.length < 2 || institution.length > 180) {
    errors.institution = 'Institution must be 2–180 characters.';
  }
  if (location.length > 140) {
    errors.location = 'Location must be 140 characters or fewer.';
  }
  if (!ISO_DATE_REGEX.test(start_date)) {
    errors.start_date = 'Select a valid start date.';
  }
  if (end_date) {
    if (!ISO_DATE_REGEX.test(end_date)) {
      errors.end_date = 'Select a valid end date.';
    } else if (ISO_DATE_REGEX.test(start_date) && end_date < start_date) {
      errors.end_date = 'End date cannot be earlier than start date.';
    }
  }
  if (grade.length > 60) {
    errors.grade = 'Grade / credential must be 60 characters or fewer.';
  }
  if (description && description.length < 5) {
    errors.description = 'If provided, learning notes must be at least 5 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      ...form,
      degree,
      field_of_study,
      institution,
      location,
      start_date,
      end_date: end_date || null,
      grade: grade || null,
      description: description || null,
    },
  };
}

export function validateProfileForm(profile) {
  const errors = {};
  const full_name = text(profile?.full_name);
  const hero_badge_text = text(profile?.hero_badge_text);
  const short_bio = text(profile?.short_bio);
  const extended_bio = text(profile?.extended_bio);

  if (full_name.length < 2 || full_name.length > 120) {
    errors.full_name = 'Full name must be 2–120 characters.';
  }
  if (hero_badge_text.length > 160) {
    errors.hero_badge_text = 'Hero badge text must be 160 characters or fewer.';
  }
  if (short_bio.length < 10 || short_bio.length > 400) {
    errors.short_bio = 'Short hero bio must be 10–400 characters.';
  }
  if (extended_bio.length > 5000) {
    errors.extended_bio = 'Extended bio must be 5000 characters or fewer.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      ...profile,
      full_name,
      hero_badge_text,
      short_bio,
      extended_bio: extended_bio || null,
    },
  };
}

export function validateSettingsForm(settings) {
  const errors = {};
  const brand_name = text(settings?.brand_name);
  const availability_text = text(settings?.availability_text);
  const contact_email = text(settings?.contact_email);
  const contact_phone = text(settings?.contact_phone);
  const location = text(settings?.location);
  const github_url = text(settings?.github_url);
  const linkedin_url = text(settings?.linkedin_url);

  if (brand_name.length < 1 || brand_name.length > 100) {
    errors.brand_name = 'Brand name is required (max 100 characters).';
  }
  if (availability_text.length > 120) {
    errors.availability_text = 'Availability text must be 120 characters or fewer.';
  }
  if (contact_email && !EMAIL_REGEX.test(contact_email)) {
    errors.contact_email = 'Enter a valid contact email address.';
  }
  if (contact_phone && !PHONE_REGEX.test(contact_phone)) {
    errors.contact_phone = 'Enter a valid phone number (7–20 characters).';
  }
  if (location.length > 160) {
    errors.location = 'Location must be 160 characters or fewer.';
  }
  if (github_url && !HTTP_URL_REGEX.test(github_url)) {
    errors.github_url = 'GitHub URL must start with http:// or https://.';
  }
  if (linkedin_url && !HTTP_URL_REGEX.test(linkedin_url)) {
    errors.linkedin_url = 'LinkedIn URL must start with http:// or https://.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      ...settings,
      brand_name,
      availability_text,
      contact_email,
      contact_phone,
      location,
      github_url,
      linkedin_url,
    },
  };
}

export function validateFileUpload(file, { allowedExts, maxSizeMb = 5, label = 'file' }) {
  if (!file) return `Please choose a ${label}.`;
  const dotIdx = file.name.lastIndexOf('.');
  const ext = dotIdx >= 0 ? file.name.slice(dotIdx).toLowerCase() : '';
  if (!allowedExts.includes(ext)) {
    return `Unsupported ${label} format. Allowed: ${allowedExts.join(', ')}.`;
  }
  if (file.size > maxSizeMb * 1024 * 1024) {
    return `${label} exceeds the ${maxSizeMb} MB size limit.`;
  }
  return '';
}
