const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    icon: { type: String, default: 'bi-code-slash', trim: true },
    technologies: [{ type: String, trim: true }],
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

serviceSchema.index({ displayOrder: 1 });
serviceSchema.index({ isActive: 1, displayOrder: 1 });

module.exports = mongoose.model('Service', serviceSchema);
