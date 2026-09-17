const aboutService = require('../services/about.service');
const ApiResponse = require('../utils/ApiResponse');

const get = async (req, res, next) => {
  try {
    const about = await aboutService.get();
    res.json(ApiResponse.success(about));
  } catch (error) { next(error); }
};

const upsert = async (req, res, next) => {
  try {
    const about = await aboutService.upsert(req.body);
    res.json(ApiResponse.success(about, 'About updated'));
  } catch (error) { next(error); }
};

module.exports = { get, upsert };
