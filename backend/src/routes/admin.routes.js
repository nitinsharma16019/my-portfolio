const router = require('express').Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { upload } = require('../middleware/upload');
const { authLimiter } = require('../middleware/rateLimiter');

// Validators
const { loginValidator, changePasswordValidator } = require('../validators/auth.validator');
const { serviceValidator, experienceValidator, skillCategoryValidator, testimonialValidator, projectValidator, credentialValidator } = require('../validators/common.validator');

// Controllers
const authController = require('../controllers/auth.controller');
const dashboardController = require('../controllers/dashboard.controller');
const profileController = require('../controllers/profile.controller');
const heroController = require('../controllers/hero.controller');
const aboutController = require('../controllers/about.controller');
const serviceController = require('../controllers/service.controller');
const skillController = require('../controllers/skill.controller');
const experienceController = require('../controllers/experience.controller');
const projectController = require('../controllers/project.controller');
const testimonialController = require('../controllers/testimonial.controller');
const contactController = require('../controllers/contact.controller');
const mediaController = require('../controllers/media.controller');
const credentialController = require('../controllers/credential.controller');

// ==================== AUTH ====================
router.post('/auth/login', authLimiter, loginValidator, validate, authController.login);
router.post('/auth/change-password', auth, changePasswordValidator, validate, authController.changePassword);
router.get('/auth/me', auth, authController.getMe);

// ==================== DASHBOARD ====================
router.get('/dashboard/stats', auth, dashboardController.getStats);

// ==================== PROFILE ====================
router.get('/profile', auth, profileController.get);
router.put('/profile', auth, profileController.upsert);

// ==================== HERO ====================
router.get('/hero', auth, heroController.getAdmin);
router.put('/hero', auth, heroController.upsert);

// ==================== ABOUT ====================
router.get('/about', auth, aboutController.get);
router.put('/about', auth, aboutController.upsert);

// ==================== SERVICES ====================
router.get('/services', auth, serviceController.getAll);
router.get('/services/:id', auth, serviceController.getById);
router.post('/services', auth, serviceValidator, validate, serviceController.create);
router.put('/services/:id', auth, serviceValidator, validate, serviceController.update);
router.delete('/services/:id', auth, serviceController.remove);
router.patch('/services/:id/toggle', auth, serviceController.toggle);
router.patch('/services/reorder', auth, serviceController.reorder);

// ==================== SKILLS ====================
router.get('/skills', auth, skillController.getAll);
router.get('/skills/:id', auth, skillController.getById);
router.post('/skills', auth, skillCategoryValidator, validate, skillController.create);
router.put('/skills/:id', auth, skillCategoryValidator, validate, skillController.update);
router.delete('/skills/:id', auth, skillController.remove);
router.patch('/skills/:id/toggle', auth, skillController.toggle);
router.patch('/skills/reorder', auth, skillController.reorder);

// ==================== EXPERIENCE ====================
router.get('/experience', auth, experienceController.getAll);
router.get('/experience/:id', auth, experienceController.getById);
router.post('/experience', auth, experienceValidator, validate, experienceController.create);
router.put('/experience/:id', auth, experienceValidator, validate, experienceController.update);
router.delete('/experience/:id', auth, experienceController.remove);
router.patch('/experience/:id/toggle', auth, experienceController.toggle);
router.patch('/experience/reorder', auth, experienceController.reorder);

// ==================== PROJECTS ====================
router.get('/projects', auth, projectController.getAll);
router.get('/projects/:id', auth, projectController.getById);
router.post('/projects', auth, projectValidator, validate, projectController.create);
router.put('/projects/:id', auth, projectValidator, validate, projectController.update);
router.delete('/projects/:id', auth, projectController.remove);
router.patch('/projects/:id/toggle', auth, projectController.toggle);
router.patch('/projects/reorder', auth, projectController.reorder);

// Project Categories
router.get('/project-categories', auth, projectController.getCategories);
router.post('/project-categories', auth, projectController.createCategory);
router.delete('/project-categories/:id', auth, projectController.deleteCategory);

// ==================== TESTIMONIALS ====================
router.get('/testimonials', auth, testimonialController.getAll);
router.get('/testimonials/:id', auth, testimonialController.getById);
router.post('/testimonials', auth, testimonialValidator, validate, testimonialController.create);
router.put('/testimonials/:id', auth, testimonialValidator, validate, testimonialController.update);
router.delete('/testimonials/:id', auth, testimonialController.remove);
router.patch('/testimonials/:id/toggle', auth, testimonialController.toggle);
router.patch('/testimonials/reorder', auth, testimonialController.reorder);

// ==================== EDUCATION & ACHIEVEMENTS ====================
router.get('/credentials', auth, credentialController.getAll);
router.patch('/credentials/reorder', auth, credentialController.reorder);
router.get('/credentials/:id', auth, credentialController.getById);
router.post('/credentials', auth, credentialValidator, validate, credentialController.create);
router.put('/credentials/:id', auth, credentialValidator, validate, credentialController.update);
router.delete('/credentials/:id', auth, credentialController.remove);
router.patch('/credentials/:id/toggle', auth, credentialController.toggle);

// ==================== CONTACT INFO ====================
router.get('/contact-info', auth, contactController.getContactInfo);
router.put('/contact-info', auth, contactController.updateContactInfo);

// ==================== INQUIRIES ====================
router.get('/inquiries', auth, contactController.getInquiries);
router.get('/inquiries/:id', auth, contactController.getInquiryById);
router.patch('/inquiries/:id', auth, contactController.updateInquiryStatus);
router.delete('/inquiries/:id', auth, contactController.deleteInquiry);

// ==================== MEDIA ====================
router.post('/media/upload', auth, upload.single('file'), mediaController.uploadFile);
router.get('/media', auth, mediaController.getAll);
router.delete('/media/:id', auth, mediaController.remove);

module.exports = router;
