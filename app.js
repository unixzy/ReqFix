require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');
const pool = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 8 }
}));

app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});

app.get('/', (req, res) => {
  res.render('index', { title: 'ReqFix' });
});

app.use('/', authRoutes);

app.use('/', dashboardRoutes);

app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Page not found',
    code: 404,
    heading: 'Page not found',
    message: "The page you're looking for doesn't exist."
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', {
    title: 'Something went wrong',
    code: 500,
    heading: 'Something went wrong',
    message: 'Please try again in a moment.'
  });
});

app.listen(PORT, () => {
  console.log(`ReqFix running at http://localhost:${PORT}`);
  pool.query('SELECT 1')
    .then(() => console.log('Database connected'))
    .catch((err) => console.error('Database connection failed:', err.code || err));
});