const express = require('express');
const experienceController = require('../controllers/experience.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const {
  idParamSchema,
  experienceSchema,
  updateExperienceSchema,
} = require('../validations/settings.validation');

const router = express.Router();

router.get('/', experienceController.getAll);
router.get('/:id', validate({ params: idParamSchema }), experienceController.getById);

router.post(
  '/',
  authenticate,
  authorize('admin', 'editor'),
  validate({ body: experienceSchema }),
  experienceController.create
);

router.put(
  '/:id',
  authenticate,
  authorize('admin', 'editor'),
  validate({ params: idParamSchema, body: updateExperienceSchema }),
  experienceController.update
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  validate({ params: idParamSchema }),
  experienceController.remove
);

module.exports = router;
