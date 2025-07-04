// passport-config.js revisi
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');
const User = require('../models/userModel'); // ⬅️ WAJIB BANGET INI!

passport.use(new LocalStrategy(
  { 
    usernameField: 'username',
    passReqToCallback: true
  },
  async (req, username, password, done) => {
    try {
      const user = await User.findByEmail(username);
      
      if (!user) {
        req.flash('error', 'Username tidak terdaftar');
        return done(null, false);
      }

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        req.flash('error', 'Password Anda salah');
        return done(null, false);
      }

      return done(null, user);
    } catch (error) {
      req.flash('error', 'Terjadi kesalahan server');
      return done(error);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id_admin);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.getById(id);
    if (!user) {
      return done(null, false);
    }
    
    const safeUser = {
      id_admin: user.id_admin,
      username: user.username
    };
    
    done(null, safeUser);
  } catch (error) {
    console.error('Deserialize error:', error);
    done(error);
  }
});