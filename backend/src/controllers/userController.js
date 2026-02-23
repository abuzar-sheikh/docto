import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../models/User.js';

function sanitizeUser(user) {
  return {
    id: user._id,
    email: user.email,
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName,
    avatar: user.avatar,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

/**
 * GET /users/me - get current user profile (protected)
 */
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    res.json({ success: true, data: { user: sanitizeUser(user) } });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /users/me - update current user (protected)
 * Body: firstName, lastName (and optionally avatar URL if set elsewhere)
 */
export const updateMe = async (req, res, next) => {
  try {
    const { firstName, lastName } = req.body;
    const updates = {};
    if (firstName !== undefined) updates.firstName = firstName.trim();
    if (lastName !== undefined) updates.lastName = lastName.trim();
    if (req.file?.path) updates.avatar = req.file.path;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    res.json({ success: true, data: { user: sanitizeUser(user) } });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /users - list users (Admin only). Optional query: role, page, limit
 */
export const getUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (role && Object.values(ROLES).includes(role)) filter.role = role;

    const skip = (Math.max(1, parseInt(page, 10)) - 1) * Math.min(100, Math.max(1, parseInt(limit, 10)));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        users: users.map((u) => sanitizeUser(u)),
        pagination: { page: Math.ceil(skip / limitNum) + 1, limit: limitNum, total },
      },
    });
  } catch (err) {
    next(err);
  }
};
