const AuditLog = require('../models/AuditLog');

const apiLogger = async (req, res, next) => {
  const originalSend = res.send;
  
  res.send = function(data) {
    res.locals.responseBody = data;
    originalSend.call(this, data);
  };

  res.on('finish', async () => {
    try {
      if (req.path.includes('/api/') && req.method !== 'OPTIONS') {
        const logEntry = {
          userId: req.user ? req.user.id : null,
          action: `${req.method} ${req.path}`,
          resource: req.path.split('/')[2] || 'unknown',
          method: req.method,
          endpoint: req.originalUrl,
          requestBody: ['POST', 'PUT', 'PATCH'].includes(req.method) 
            ? sanitizeBody(req.body) : null,
          responseStatus: res.statusCode,
          ipAddress: req.ip || req.connection.remoteAddress,
          details: `${req.method} ${req.originalUrl} - ${res.statusCode}`
        };

        await AuditLog.create(logEntry);
      }
    } catch (error) {
      console.error('Audit logging error:', error.message);
    }
  });

  next();
};

function sanitizeBody(body) {
  if (!body) return null;
  const sanitized = { ...body };
  if (sanitized.password) sanitized.password = '***REDACTED***';
  return sanitized;
}

module.exports = apiLogger;