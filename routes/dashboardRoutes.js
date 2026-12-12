const router = require('express').Router();
const { requireLogin, requireRole } = require('../middleware/auth');

const HOME = { requester: '/requests', technician: '/technician', admin: '/admin' };

router.get('/dashboard', requireLogin, (req, res) => {
  res.redirect(HOME[req.session.user.role]);
});

router.get('/requests', requireRole('requester'), (req, res) => {
  res.render('home', {
    title: 'My requests',
    heading: 'My requests',
    message: 'Your maintenance requests will appear here.'
  });
});

router.get('/technician', requireRole('technician'), (req, res) => {
  res.render('home', {
    title: 'My jobs',
    heading: 'My jobs',
    message: 'Incoming requests and your jobs will appear here.'
  });
});

router.get('/admin', requireRole('admin'), (req, res) => {
  res.render('home', {
    title: 'Admin dashboard',
    heading: 'Admin dashboard',
    message: 'The queue, technicians, and reports will appear here.'
  });
});

module.exports = router;