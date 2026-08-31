const { prisma } = require('../lib/prisma');

/**
 * Audit logger middleware — logs booking, payment, cancellation events
 * Called after route handlers via app.use(auditLogger)
 */
async function auditLogger(req, res, next) {
  // Only log mutating actions on key endpoints
  const loggableActions = {
    'POST /api/bookings': 'BOOKING_CREATED',
    'PUT /api/bookings': 'BOOKING_UPDATED',
    'POST /api/payments': 'PAYMENT_INITIATED',
    'POST /api/hotels': 'HOTEL_CREATED',
    'DELETE /api/hotels': 'HOTEL_DELETED',
    'POST /api/packages': 'PACKAGE_CREATED',
    'DELETE /api/packages': 'PACKAGE_DELETED',
    'POST /api/destinations': 'DESTINATION_CREATED',
    'DELETE /api/destinations': 'DESTINATION_DELETED',
  };

  const key = `${req.method} ${req.route?.path ? req.baseUrl : ''}`;
  const action = loggableActions[key];

  if (action && req.auth?.userId) {
    try {
      await prisma.auditLog.create({
        data: {
          user_id: req.auth.userId,
          action,
          entity_type: req.baseUrl?.split('/')[2] || 'unknown',
          entity_id: req.params?.id || null,
          metadata: { method: req.method, path: req.path },
        },
      });
    } catch (err) {
      // Non-blocking — don't fail the request on log error
      console.error('Audit log error:', err.message);
    }
  }

  next();
}

module.exports = { auditLogger };
