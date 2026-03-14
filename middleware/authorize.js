const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Access denied. Insufficient permissions.',
        requiredRoles: roles,
        yourRole: req.user.role
      });
    }

    next();
  };
};

// Middleware to filter data by base for non-admin users
const filterByBase = (req, res, next) => {
  if (req.user.role === 'admin') {
    req.baseFilter = {};
  } else {
    req.baseFilter = { baseId: req.user.assignedBaseId };
  }
  next();
};

module.exports = { authorize, filterByBase };