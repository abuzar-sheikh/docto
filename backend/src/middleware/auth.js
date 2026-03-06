import { verifyAccessToken } from '../utils/tokenUtils.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../models/User.js';

/**
 * Protect routes: require valid JWT in Authorization header (Bearer) or cookie.
 * Attaches req.user = { id, role }.
 */

// protect     → WHO ARE YOU?
// restrictTo → CAN YOU DO THIS?

export const protect = async (req, res, next) => {
  try {
    let token =
      req.headers.authorization?.startsWith('Bearer ') &&
      req.headers.authorization.slice(7);
    if (!token && req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }
    if (!token) {
      throw new ApiError(401, 'Not authenticated');
    }
    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub).select('_id role isActive');
    if (!user || !user.isActive) {
      throw new ApiError(401, 'User not found or inactive');
    }
    req.user = { id: user._id.toString(), role: user.role };
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      next(new ApiError(401, 'Invalid or expired token'));
      return;
    }
    next(err);
  }
};

/**
 * Restrict to given roles. Use after protect().
 * @param  {...string} allowedRoles e.g. ROLES.ADMIN, ROLES.DOCTOR
 */
export const restrictTo = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      next(new ApiError(401, 'Not authenticated'));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(new ApiError(403, 'You do not have permission for this action'));
      return;
    }
    next();
  };
};
