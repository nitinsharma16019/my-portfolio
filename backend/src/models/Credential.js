const mongoose = require('mongoose');

/**
 * Education, certifications and achievements shown in the
 * "Education & Achievements" section of the portfolio.
 */
const CREDENTIAL_TYPES = ['education', 'certification', 'achievement'];

const credentialSchema = new mongoose.Schema(
  {
    type: { type: String, enum: CREDENTIAL_TYPES, default: 'education', index: true },
    title: { type: String, required: true, trim: true },          // e.g. "Master of Computer Applications (MCA)"
    institution: { type: String, trim: true, default: '' },       // school, issuer or awarding body
    location: { type: String, trim: true, default: '' },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },                       // completion / award date
    score: { type: String, trim: true, default: '' },             // e.g. "9.0 CGPA", "Rank 1,778 / 45,000"
    description: { type: String, trim: true, default: '' },
    credentialUrl: { type: String, trim: true, default: '' },     // certificate / verification link
    icon: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

credentialSchema.index({ type: 1, displayOrder: 1 });

module.exports = mongoose.model('Credential', credentialSchema);
module.exports.CREDENTIAL_TYPES = CREDENTIAL_TYPES;
