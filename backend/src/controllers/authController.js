import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/tokenUtils.js';
import { ROLES } from '../models/User.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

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
 * POST /auth/register
 * Body: email, password, firstName, lastName, role (optional, default Patient)
 * Validation handled by validateRegister middleware.
 */
export const register = async (req, res, next) => {
  try {
    const { email, password, firstName, lastName, role } = req.body;
    const allowedRoles = [ROLES.PATIENT, ROLES.DOCTOR];
    const finalRole = role && allowedRoles.includes(role) ? role : ROLES.PATIENT;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      throw new ApiError(409, 'Email already registered');
    }

    const user = await User.create({
      email: email.toLowerCase().trim(),
      password,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      role: finalRole,
    });

    const accessToken = generateAccessToken(user._id.toString(), user.role);
    const refreshToken = generateRefreshToken(user._id.toString());
    await User.findByIdAndUpdate(user._id, { refreshToken });

    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
    res.status(201).json({
      success: true,
      data: {
        user: sanitizeUser(user),
        accessToken,
        expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /auth/login
 * Body: email, password
 * Validation handled by validateLogin middleware.
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !user.isActive) {
      throw new ApiError(401, 'Invalid email or password');
    }
    const match = await user.comparePassword(password);
    if (!match) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const accessToken = generateAccessToken(user._id.toString(), user.role);
    const refreshToken = generateRefreshToken(user._id.toString());
    await User.findByIdAndUpdate(user._id, { refreshToken });

    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
    res.json({
      success: true,
      data: {
        user: sanitizeUser(user),
        accessToken,
        expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /auth/refresh
 * Cookie: refreshToken (or Body: refreshToken)
 */
export const refresh = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) {
      throw new ApiError(401, 'Refresh token required');
    }
    const payload = verifyRefreshToken(token);
    const user = await User.findById(payload.sub).select('_id role isActive refreshToken');
    if (!user || !user.isActive || user.refreshToken !== token) {
      throw new ApiError(401, 'Invalid or expired refresh token');
    }

    const accessToken = generateAccessToken(user._id.toString(), user.role);
    res.json({
      success: true,
      data: {
        accessToken,
        expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /auth/logout
 * Clears refresh token from DB and cookie.
 * If protect middleware is used, also invalidates current user's token.
 */
export const logout = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (token) {
      try {
        const payload = verifyRefreshToken(token);
        if (payload?.sub) {
          await User.findByIdAndUpdate(payload.sub, { refreshToken: null });
        }
      } catch (err) {
        // Token invalid/expired - still clear cookie
      }
    }
    // Also clear if user is authenticated via protect middleware
    if (req.user?.id) {
      await User.findByIdAndUpdate(req.user.id, { refreshToken: null });
    }
    res.clearCookie('refreshToken', COOKIE_OPTIONS);
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
};
