const mediaService = require('../services/media.service');
const ApiResponse = require('../utils/ApiResponse');

const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file provided' });
    }
    const folder = req.body.folder || 'portfolio/general';
    const media = await mediaService.upload(req.file, folder);
    res.status(201).json(ApiResponse.created(media, 'File uploaded'));
  } catch (error) { next(error); }
};

const getAll = async (req, res, next) => {
  try {
    const result = await mediaService.getAll(req.query);
    res.json(ApiResponse.success(result));
  } catch (error) { next(error); }
};

const remove = async (req, res, next) => {
  try {
    await mediaService.delete(req.params.id);
    res.json(ApiResponse.noContent('Media deleted'));
  } catch (error) { next(error); }
};

module.exports = { uploadFile, getAll, remove };
