const mongoose = require('mongoose');

const contactInfoSchema = new mongoose.Schema(
  {
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    location: { type: String, trim: true },
    mapUrl: { type: String, trim: true },
    availabilityStatus: { type: String, default: 'Available for Freelance', trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ContactInfo', contactInfoSchema);
