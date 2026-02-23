/**
 * Pagination utility functions for consistent pagination across the app
 */

/**
 * Parse and validate pagination parameters
 * @param {Object} query - Express query object
 * @param {Object} options - Options { defaultPage: number, defaultLimit: number, maxLimit: number }
 * @returns {{ skip: number, limit: number, page: number }}
 */
export const parsePagination = (query, options = {}) => {
  const {
    defaultPage = 1,
    defaultLimit = 20,
    maxLimit = 100,
  } = options;

  const page = Math.max(1, parseInt(query.page, 10) || defaultPage);
  const limit = Math.min(maxLimit, Math.max(1, parseInt(query.limit, 10) || defaultLimit));
  const skip = (page - 1) * limit;

  return { skip, limit, page };
};

/**
 * Format pagination response
 * @param {number} page - Current page number
 * @param {number} limit - Items per page
 * @param {number} total - Total number of items
 * @returns {{ page: number, limit: number, total: number, totalPages: number, hasNext: boolean, hasPrev: boolean }}
 */
export const formatPagination = (page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
};
