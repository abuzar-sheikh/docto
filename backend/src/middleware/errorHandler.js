/**
 * Global error handler. Send consistent JSON error response.
 */
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  if (process.env.NODE_ENV === 'development') {
    console.error(err);
    return res.status(statusCode).json({
      success: false,
      message,
      ...(err.stack && { stack: err.stack }),
    });
  }

  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? 'Internal Server Error' : message,
  });
};
