const requireAuth = (req, res, next) => {
  const userId = req.session.userId;
  if (!userId) {
    return res.redirect("/login");
  }
  next();
};

module.exports = requireAuth;
