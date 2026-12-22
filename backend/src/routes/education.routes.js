const express = require('express');
const educationController = require('../controllers/education.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const {
  idParamSchema,
  educationSchema,
  updateEducationSchema,
} = require('../validations/settings.validation');

const router = express.Router();

router.get('/', educationController.getAll);
router.get('/:id', validate({ params: idParamSchema }), educationController.getById);

router.post(
  '/',
  authenticate,
  authorize('admin', 'editor'),
  validate({ body: educationSchema }),
  educationController.create
);

router.put(
  '/:id',
  authenticate,
  authorize('admin', 'editor'),
  validate({ params: idParamSchema, body: updateEducationSchema }),
  educationController.update
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  validate({ params: idParamSchema }),
  educationController.remove
);

module.exports = router;
