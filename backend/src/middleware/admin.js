const { authRequired } = require('./auth');

function adminRequired(req, res, next) {
  return authRequired(req, res, () => {
    if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
    next();
  });
}

module.exports = { adminRequired };

