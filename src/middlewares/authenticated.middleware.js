function authenticated(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ status: 'fail', message: 'Not authenticated' });
  }
  next();
}

module.exports = authenticated;
