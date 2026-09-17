const { body } = require('express-validator');

const inquiryValidator = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
  body('email').isEmail().withMessage('Please enter a valid email').normalizeEmail(),
  body('projectType').optional().trim().isLength({ max: 100 }),
  body('budgetRange').optional().trim().isLength({ max: 50 }),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10 and 2000 characters'),
];

module.exports = { inquiryValidator };
