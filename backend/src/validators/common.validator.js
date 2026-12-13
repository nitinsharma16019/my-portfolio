const { body } = require('express-validator');

const projectValidator = [
  body('title').trim().notEmpty().withMessage('Project title is required'),
  body('slug').trim().notEmpty().withMessage('Slug is required').isSlug().withMessage('Invalid slug format'),
  body('shortDescription').optional().trim(),
  body('technologies').optional().isArray().withMessage('Technologies must be an array'),
  body('isFeatured').optional().isBoolean(),
  body('isActive').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('role').optional({ values: 'null' }).trim().isLength({ max: 150 }),
  body('challenges').optional().isArray().withMessage('Challenges must be an array'),
  body('challenges.*.title').optional().trim().isLength({ max: 200 }),
  body('challenges.*.solution').optional().trim().isLength({ max: 2000 }),
];

const serviceValidator = [
  body('title').trim().notEmpty().withMessage('Service title is required'),
  body('description').trim().notEmpty().withMessage('Service description is required'),
  body('icon').optional().trim(),
  body('technologies').optional().isArray(),
  body('isActive').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),
];

const experienceValidator = [
  body('company').trim().notEmpty().withMessage('Company name is required'),
  body('position').trim().notEmpty().withMessage('Position is required'),
  body('startDate').notEmpty().withMessage('Start date is required'),
  body('isCurrent').optional().isBoolean(),
  body('isActive').optional().isBoolean(),
];

const skillCategoryValidator = [
  body('name').trim().notEmpty().withMessage('Category name is required'),
  body('skills').optional().isArray(),
  body('isActive').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),
];

const credentialValidator = [
  body('type').optional().isIn(['education', 'certification', 'achievement']).withMessage('Invalid type'),
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
  body('institution').optional({ values: 'null' }).trim().isLength({ max: 200 }),
  body('location').optional({ values: 'null' }).trim().isLength({ max: 120 }),
  body('score').optional({ values: 'null' }).trim().isLength({ max: 100 }),
  body('description').optional({ values: 'null' }).trim().isLength({ max: 1000 }),
  body('credentialUrl').optional({ values: 'falsy' }).trim().isURL({ require_protocol: true }).withMessage('Credential link must be a full URL (https://…)'),
  body('startDate').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid start date'),
  body('endDate').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid end date'),
  body('isActive').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),
];

const testimonialValidator = [
  body('clientName').trim().notEmpty().withMessage('Client name is required'),
  body('content').trim().notEmpty().withMessage('Testimonial content is required'),
  body('rating').optional().isInt({ min: 1, max: 5 }),
  body('isActive').optional().isBoolean(),
];

module.exports = {
  projectValidator,
  serviceValidator,
  experienceValidator,
  skillCategoryValidator,
  testimonialValidator,
  credentialValidator,
};
