function requireAuth(req, res, next) {
  if (!req.session?.currentUserId) {
    return res.status(401).json({ message: 'You have to be logged in' });
  }
  return next();
}

function requireTeacher(req, res, next) {
  if (req.session?.currentRole !== 'teacher') {
    return res.status(403).json({ message: 'Only teachers can do this' });
  }
  return next();
}

module.exports = { requireAuth, requireTeacher };
