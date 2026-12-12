const bcrypt = require('bcrypt');
const User = require('../models/userModel');

const USER_TYPES = ['student', 'faculty', 'non_teaching_staff'];

exports.showRegister = (req, res) => {
  res.render('register', { title: 'Create account', errors: [], values: {} });
};

exports.register = async (req, res) => {
  const fullName = (req.body.full_name || '').trim();
  const email = (req.body.email || '').trim().toLowerCase();
  const userType = req.body.user_type;
  const password = req.body.password || '';
  const confirm = req.body.confirm_password || '';
  const domain = process.env.ALLOWED_EMAIL_DOMAIN;
  const suffix = '@' + domain;
  const local = email.slice(0, -suffix.length);

  const errors = [];
  if (!fullName) errors.push('Full name is required.');
  if (!email.endsWith(suffix) || !/^[^\s@]+$/.test(local)) {
    errors.push(`Use your ${suffix} email address.`);
  }
  if (!USER_TYPES.includes(userType)) errors.push('Please choose your position.');
  if (password.length < 8) errors.push('Password must be at least 8 characters.');
  if (password !== confirm) errors.push('Passwords do not match.');
  if (errors.length === 0 && (await User.findByEmail(email))) {
    errors.push('An account with this email already exists.');
  }

  if (errors.length) {
    return res.status(400).render('register', {
      title: 'Create account',
      errors,
      values: { full_name: fullName, email, user_type: userType }
    });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await User.createRequester({ fullName, email, passwordHash, userType });
  res.redirect('/login?registered=1');
};

exports.showLogin = (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.render('login', {
    title: 'Log in',
    error: null,
    registered: req.query.registered === '1',
    email: ''
  });
};

exports.login = async (req, res, next) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';

  const user = await User.findByEmail(email);
  const ok = user && user.is_active && (await bcrypt.compare(password, user.password_hash));

  if (!ok) {
    return res.status(401).render('login', {
      title: 'Log in',
      error: 'Incorrect email or password.',
      registered: false,
      email
    });
  }

  req.session.regenerate((err) => {
    if (err) return next(err);
    req.session.user = {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role
    };
    req.session.save(() => res.redirect('/dashboard'));
  });
};

exports.logout = (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    res.redirect('/login');
  });
};