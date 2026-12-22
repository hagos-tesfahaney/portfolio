const express = require('express');
const skillController = require('../controllers/skill.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const {
  idParamSchema,
  createSkillSchema,
  updateSkillSchema,
  skillQuerySchema,
} = require('../validations/skill.validation');

const router = express.Router();

router.get('/', validate({ query: skillQuerySchema }), skillController.getAll);
router.get('/:id', validate({ params: idParamSchema }), skillController.getById);

router.post(
  '/',
  authenticate,
  authorize('admin', 'editor'),
  validate({ body: createSkillSchema }),
  skillController.create
);

router.put(
  '/:id',
  authenticate,
  authorize('admin', 'editor'),
  validate({ params: idParamSchema, body: updateSkillSchema }),
  skillController.update
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  validate({ params: idParamSchema }),
  skillController.remove
);

module.exports = router;
