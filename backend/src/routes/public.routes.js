const router = require('express').Router();
const { contactLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');
const { inquiryValidator } = require('../validators/inquiry.validator');

const profileController = require('../controllers/profile.controller');
const heroController = require('../controllers/hero.controller');
const aboutController = require('../controllers/about.controller');
const serviceController = require('../controllers/service.controller');
const skillController = require('../controllers/skill.controller');
const experienceController = require('../controllers/experience.controller');
const projectController = require('../controllers/project.controller');
const testimonialController = require('../controllers/testimonial.controller');
const contactController = require('../controllers/contact.controller');
const credentialController = require('../controllers/credential.controller');

// Profile & Hero
router.get('/profile', profileController.get);
router.get('/hero', heroController.getPublic);
router.get('/about', aboutController.get);

// Services
router.get('/services', serviceController.getPublic);

// Skills
router.get('/skills', skillController.getPublic);

// Experience
router.get('/experience', experienceController.getPublic);

// Projects
router.get('/projects', projectController.getPublic);
router.get('/projects/:slug', projectController.getBySlug);

// Testimonials
router.get('/testimonials', testimonialController.getPublic);

// Education & achievements
router.get('/credentials', credentialController.getPublic);

// Contact
router.get('/contact-info', contactController.getContactInfo);
router.post('/contact', contactLimiter, inquiryValidator, validate, contactController.submitInquiry);

module.exports = router;
