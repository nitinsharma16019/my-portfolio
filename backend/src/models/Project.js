const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: { type: String, trim: true },
    fullDescription: { type: String, trim: true },
    problem: { type: String, trim: true },
    solution: { type: String, trim: true },
    features: [{ type: String, trim: true }],
    myContribution: { type: String, trim: true },
    role: { type: String, trim: true, default: '' },               // e.g. "Lead Frontend Developer"
    challenges: [                                                  // technical challenges & how they were solved
      {
        title: { type: String, trim: true },
        solution: { type: String, trim: true },
      },
    ],
    technologies: [{ type: String, trim: true }],
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'ProjectCategory', default: null },
    thumbnail: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    gallery: [
      {
        url: { type: String },
        publicId: { type: String },
        caption: { type: String, default: '' },
      },
    ],
    liveUrl: { type: String, default: '', trim: true },
    githubUrl: { type: String, default: '', trim: true },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

projectSchema.index({ isFeatured: 1, isActive: 1, displayOrder: 1 });

module.exports = mongoose.model('Project', projectSchema);
