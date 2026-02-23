import jwt from "jsonwebtoken";

const ACCESS_SECRET =
  process.env.JWT_ACCESS_SECRET || "myDoctorkiDukaan0seZtak";
const REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET || "myDoctorkiDukaan0seZtakRefresh";
const ACCESS_EXPIRES = process.env.JWT_ACCESS_EXPIRES_IN || "15m";
const REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES_IN || "7d";

if (!ACCESS_SECRET || !REFRESH_SECRET) {
  throw new Error("JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be set");
}

/**
 * Generate access token (short-lived).
 * @param {string} userId
 * @param {string} role
 * @returns {string}
 */
export const generateAccessToken = (userId, role) => {
  return jwt.sign({ sub: userId, role }, ACCESS_SECRET, {
    expiresIn: ACCESS_EXPIRES,
  });
};

/**
 * Generate refresh token (long-lived).
 * @param {string} userId
 * @returns {string}
 */
export const generateRefreshToken = (userId) => {
  return jwt.sign({ sub: userId, type: "refresh" }, REFRESH_SECRET, {
    expiresIn: REFRESH_EXPIRES,
  });
};

/**
 * Verify access token. Returns payload or throws.
 * @param {string} token
 * @returns {{ sub: string, role: string }}
 */
export const verifyAccessToken = (token) => {
  return jwt.verify(token, ACCESS_SECRET);
};

/**
 * Verify refresh token. Returns payload or throws.
 * @param {string} token
 * @returns {{ sub: string, type: string }}
 */
export const verifyRefreshToken = (token) => {
  const payload = jwt.verify(token, REFRESH_SECRET);
  if (payload.type !== "refresh") throw new Error("Invalid refresh token");
  return payload;
};
