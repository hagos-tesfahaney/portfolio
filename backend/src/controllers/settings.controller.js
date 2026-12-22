const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/response');
const settingsService = require('../services/settings.service');

const getSettings = asyncHandler(async (_req, res) => {
  const { map, items } = await settingsService.getSettings();
  return sendResponse(res, {
    message: 'Site settings retrieved successfully.',
    data: map,
    meta: { items },
  });
});

const updateSettings = asyncHandler(async (req, res) => {
  const { map, items } = await settingsService.updateSettings(req.body);
  return sendResponse(res, {
    message: 'Site settings updated successfully.',
    data: map,
    meta: { items },
  });
});

const getDashboardStats = asyncHandler(async (_req, res) => {
  const stats = await settingsService.getDashboardStats();
  return sendResponse(res, {
    message: 'Dashboard summary retrieved.',
    data: stats,
  });
});

module.exports = {
  getSettings,
  updateSettings,
  getDashboardStats,
};
