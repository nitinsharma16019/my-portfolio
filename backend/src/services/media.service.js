const Media = require('../models/Media');
const { uploadToCloudinary, deleteFromCloudinary } = require('../middleware/upload');
const ApiError = require('../utils/ApiError');

class MediaService {
  async upload(file, folder = 'portfolio/general') {
    const resourceType = file.mimetype.startsWith('image/') ? 'image' : 'raw';
    const result = await uploadToCloudinary(file.buffer, folder, resourceType);

    const media = await Media.create({
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: result.resource_type,
      fileName: file.originalname,
      fileType: file.mimetype,
      size: file.size,
      folder,
    });

    return media;
  }

  async getAll(query = {}) {
    const { folder, page = 1, limit = 20 } = query;
    const filter = {};
    if (folder) filter.folder = folder;

    const total = await Media.countDocuments(filter);
    const media = await Media.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    return {
      media,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) },
    };
  }

  async delete(id) {
    const media = await Media.findById(id);
    if (!media) throw ApiError.notFound('Media not found');

    await deleteFromCloudinary(media.publicId, media.resourceType);
    await Media.findByIdAndDelete(id);
    return media;
  }
}

module.exports = new MediaService();
