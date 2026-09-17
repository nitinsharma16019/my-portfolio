const mongoose = require('mongoose');

const skillCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    icon: { type: String, default: 'bi-code-slash', trim: true },
    skills: [
      {
        name: { type: String, required: true, trim: true },
        icon: { type: String, default: '', trim: true },
      },
    ],
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

skillCategorySchema.index({ displayOrder: 1 });

module.exports = mongoose.model('SkillCategory', skillCategorySchema);
