const mongoose = require('mongoose');
const { INQUIRY_STATUSES } = require('../config/constants');

const inquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    projectType: { type: String, trim: true },
    budgetRange: { type: String, trim: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: INQUIRY_STATUSES, default: 'new' },
    adminNotes: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

inquirySchema.index({ status: 1 });
inquirySchema.index({ createdAt: -1 });

module.exports = mongoose.model('Inquiry', inquirySchema);
