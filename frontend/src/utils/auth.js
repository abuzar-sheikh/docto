/**
 * Authentication utility functions
 */

/**
 * Get stored access token
 */
export const getAccessToken = () => {
  return localStorage.getItem('accessToken');
};

/**
 * Get stored user data
 */
export const getStoredUser = () => {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

/**
 * Clear all auth data from storage
 */
export const clearAuthData = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('user');
};

/**
 * Check if user has specific role
 */
export const hasRole = (user, role) => {
  return user?.role === role;
};

/**
 * Check if user has any of the specified roles
 */
export const hasAnyRole = (user, roles = []) => {
  if (!user || !roles.length) return false;
  return roles.includes(user.role);
};
