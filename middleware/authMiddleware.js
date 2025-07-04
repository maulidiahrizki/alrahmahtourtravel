// middleware/authMiddleware.js
exports.ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  req.flash('error', 'Silakan login terlebih dahulu');
  res.redirect('/login');
};

// Middleware untuk memastikan user adalah admin
// (Sesuaikan dengan struktur database Anda)
exports.ensureAdmin = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  req.flash('error', 'Akses ditolak');
  res.redirect('/login');
};
