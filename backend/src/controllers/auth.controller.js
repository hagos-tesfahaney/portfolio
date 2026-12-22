const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/response');
const authService = require('../services/auth.service');

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  return sendResponse(res, {
    message: 'Signed in successfully.',
    data: result,
  });
});

const register = asyncHandler(async (req, res) => {
  const admin = await authService.registerAdmin(req.body);
  return sendResponse(res, {
    statusCode: 201,
    message: 'Admin account created successfully.',
    data: admin,
  });
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);
  return sendResponse(res, {
    message: 'Current user fetched.',
    data: user,
  });
});

const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user.id, req.body);
  return sendResponse(res, {
    message: 'Password updated successfully.',
  });
});

module.exports = {
  login,
  register,
  me,
  changePassword,
};
