const express = require('express');
const aboutController = require('../controllers/about.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const { uploadDocument, uploadImage } = require('../middleware/upload');
const {
  idParamSchema,
  aboutProfileSchema,
  focusAreaSchema,
  updateFocusAreaSchema,
} = require('../validations/settings.validation');

const router = express.Router();

router.get('/', aboutController.getAbout);
router.get('/cv/download', aboutController.downloadCv);

router.put(
  '/',
  authenticate,
  authorize('admin', 'editor'),
  validate({ body: aboutProfileSchema }),
  aboutController.updateProfile
);

router.post(
  '/cv',
  authenticate,
  authorize('admin', 'editor'),
  uploadDocument.single('cv'),
  aboutController.uploadCv
);

router.post(
  '/avatar',
  authenticate,
  authorize('admin', 'editor'),
  uploadImage.single('image'),
  aboutController.uploadProfileImage
);

router.post(
  '/focus-areas',
  authenticate,
  authorize('admin', 'editor'),
  validate({ body: focusAreaSchema }),
  aboutController.createFocusArea
);

router.put(
  '/focus-areas/:id',
  authenticate,
  authorize('admin', 'editor'),
  validate({ params: idParamSchema, body: updateFocusAreaSchema }),
  aboutController.updateFocusArea
);

router.delete(
  '/focus-areas/:id',
  authenticate,
  authorize('admin'),
  validate({ params: idParamSchema }),
  aboutController.deleteFocusArea
);

module.exports = router;
