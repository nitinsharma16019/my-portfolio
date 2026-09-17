const mongoose = require('mongoose');

const aboutSchema = new mongoose.Schema(
  {
    title: { type: String, default: 'About Me', trim: true },
    description: { type: String, required: true, trim: true },
    highlights: [
      {
        icon: { type: String, trim: true },
        title: { type: String, trim: true },
        description: { type: String, trim: true },
      },
    ],
    profileImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('About', aboutSchema);
