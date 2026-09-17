const mongoose = require('mongoose');

const heroSchema = new mongoose.Schema(
  {
    heading: { type: String, required: true, trim: true },
    subheading: { type: String, trim: true },
    description: { type: String, trim: true },
    primaryCta: {
      text: { type: String, default: 'View My Work' },
      link: { type: String, default: '#projects' },
    },
    secondaryCta: {
      text: { type: String, default: "Let's Work Together" },
      link: { type: String, default: '#contact' },
    },
    heroImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    techHighlights: [{ type: String, trim: true }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hero', heroSchema);
