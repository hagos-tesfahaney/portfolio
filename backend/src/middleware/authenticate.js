const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyToken } = require('../utils/generateToken');
const adminRepository = require('../repositories/admin.repository');

const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    throw new ApiError(401, 'Authentication required. Please provide a Bearer token.');
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    throw new ApiError(401, 'Invalid or expired authentication token.');
  }

  const admin = await adminRepository.findById(decoded.sub);
  if (!admin) {
    throw new ApiError(401, 'Authenticated account no longer exists.');
  }

  req.user = {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
  };

  next();
});

module.exports = authenticate;
