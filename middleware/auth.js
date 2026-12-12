function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.session.user) return res.redirect('/login');
    if (!roles.includes(req.session.user.role)) {
      return res.status(403).render('error', {
        title: 'Access denied',
        code: 403,
        heading: 'Access denied',
        message: "You don't have permission to view this page."
      });
    }
    next();
  };
}

module.exports = { requireLogin, requireRole };