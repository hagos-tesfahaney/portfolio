const express = require('express');
const settingsController = require('../controllers/settings.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const { updateSettingsSchema } = require('../validations/settings.validation');

const router = express.Router();

router.get('/', settingsController.getSettings);

router.get(
  '/stats',
  authenticate,
  authorize('admin', 'editor'),
  settingsController.getDashboardStats
);

router.put(
  '/',
  authenticate,
  authorize('admin'),
  validate({ body: updateSettingsSchema }),
  settingsController.updateSettings
);

module.exports = router;
