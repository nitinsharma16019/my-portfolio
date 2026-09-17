const profileService = require('../services/profile.service');
const ApiResponse = require('../utils/ApiResponse');

const get = async (req, res, next) => {
  try {
    const profile = await profileService.get();
    res.json(ApiResponse.success(profile));
  } catch (error) { next(error); }
};

const upsert = async (req, res, next) => {
  try {
    const profile = await profileService.upsert(req.body);
    res.json(ApiResponse.success(profile, 'Profile updated'));
  } catch (error) { next(error); }
};

module.exports = { get, upsert };
