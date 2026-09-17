const heroService = require('../services/hero.service');
const ApiResponse = require('../utils/ApiResponse');

const getPublic = async (req, res, next) => {
  try {
    const hero = await heroService.get();
    res.json(ApiResponse.success(hero));
  } catch (error) { next(error); }
};

const getAdmin = async (req, res, next) => {
  try {
    const hero = await heroService.getAdmin();
    res.json(ApiResponse.success(hero));
  } catch (error) { next(error); }
};

const upsert = async (req, res, next) => {
  try {
    const hero = await heroService.upsert(req.body);
    res.json(ApiResponse.success(hero, 'Hero updated'));
  } catch (error) { next(error); }
};

module.exports = { getPublic, getAdmin, upsert };
