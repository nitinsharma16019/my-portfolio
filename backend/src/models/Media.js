const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    resourceType: { type: String, default: 'image' },
    fileName: { type: String, trim: true },
    fileType: { type: String, trim: true },
    size: { type: Number, default: 0 },
    folder: { type: String, trim: true },
    relatedModel: { type: String, trim: true },
    relatedId: { type: mongoose.Schema.Types.ObjectId, default: null },
  },
  { timestamps: true }
);

mediaSchema.index({ folder: 1 });
mediaSchema.index({ relatedModel: 1, relatedId: 1 });

module.exports = mongoose.model('Media', mediaSchema);
