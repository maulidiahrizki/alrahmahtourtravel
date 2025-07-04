const passport = require('passport');

// Tampilkan halaman login
exports.loginPage = (req, res) => {
  res.render('auth/login', {
    messages: req.flash()
  });
};

// Proses login
exports.login = (req, res, next) => {
  passport.authenticate('local', {
    successRedirect: '/dashboard',
    failureRedirect: '/login',
    failureFlash: true
  })(req, res, next);
};

// Dashboard setelah login
exports.dashboard = (req, res) => {
  if (!req.user) {
    req.flash('error', 'Silakan login terlebih dahulu');
    return res.redirect('/login');
  }

  res.render('cm/dashboard', {
    user: req.user,
    currentPath: '/dashboard',
    messages: req.flash()
  });
};

// Logout
exports.logout = (req, res) => {
  req.logout(function(err) {
    if (err) {
      console.log(err);
      return res.redirect('/dashboard');
    }
    req.session.destroy(() => {
      res.clearCookie('connect.sid');
      res.redirect('/login');
    });
  });
};
