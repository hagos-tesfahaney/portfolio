const express = require('express');
const projectController = require('../controllers/project.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const { uploadImage } = require('../middleware/upload');
const {
  idParamSchema,
  createProjectSchema,
  updateProjectSchema,
  projectQuerySchema,
} = require('../validations/project.validation');

const router = express.Router();

router.get('/', validate({ query: projectQuerySchema }), projectController.getAll);
router.get('/slug/:slug', projectController.getBySlug);
router.get('/:id', validate({ params: idParamSchema }), projectController.getById);

router.post(
  '/upload',
  authenticate,
  authorize('admin', 'editor'),
  uploadImage.single('image'),
  projectController.uploadCover
);

router.post(
  '/',
  authenticate,
  authorize('admin', 'editor'),
  validate({ body: createProjectSchema }),
  projectController.create
);

router.put(
  '/:id',
  authenticate,
  authorize('admin', 'editor'),
  validate({ params: idParamSchema, body: updateProjectSchema }),
  projectController.update
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  validate({ params: idParamSchema }),
  projectController.remove
);

module.exports = router;
