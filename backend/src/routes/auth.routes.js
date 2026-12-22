const express = require('express');
const authController = require('../controllers/auth.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimiter');
const {
  loginSchema,
  registerAdminSchema,
  changePasswordSchema,
} = require('../validations/auth.validation');

const router = express.Router();

router.post('/login', authLimiter, validate({ body: loginSchema }), authController.login);

router.get('/me', authenticate, authController.me);

router.post(
  '/register',
  authenticate,
  authorize('admin'),
  validate({ body: registerAdminSchema }),
  authController.register
);

router.patch(
  '/password',
  authenticate,
  validate({ body: changePasswordSchema }),
  authController.changePassword
);

module.exports = router;
