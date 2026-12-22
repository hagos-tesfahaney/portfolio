const express = require('express');
const contactController = require('../controllers/contact.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const { contactLimiter } = require('../middleware/rateLimiter');
const {
  idParamSchema,
  submitContactSchema,
  updateMessageStatusSchema,
  contactQuerySchema,
} = require('../validations/contact.validation');

const router = express.Router();

// Public contact form submission
router.post(
  '/',
  contactLimiter,
  validate({ body: submitContactSchema }),
  contactController.submit
);

// Protected inbox endpoints
router.get(
  '/',
  authenticate,
  authorize('admin', 'editor'),
  validate({ query: contactQuerySchema }),
  contactController.getAll
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('admin', 'editor'),
  validate({ params: idParamSchema, body: updateMessageStatusSchema }),
  contactController.updateStatus
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  validate({ params: idParamSchema }),
  contactController.remove
);

module.exports = router;
