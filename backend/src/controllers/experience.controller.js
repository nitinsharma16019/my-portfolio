const experienceService = require('../services/experience.service');
const ApiResponse = require('../utils/ApiResponse');

const getPublic = async (req, res, next) => {
  try {
    const items = await experienceService.getAll(true);
    res.json(ApiResponse.success(items));
  } catch (error) { next(error); }
};

const getAll = async (req, res, next) => {
  try {
    const items = await experienceService.getAll();
    res.json(ApiResponse.success(items));
  } catch (error) { next(error); }
};

const getById = async (req, res, next) => {
  try {
    const item = await experienceService.getById(req.params.id);
    res.json(ApiResponse.success(item));
  } catch (error) { next(error); }
};

const create = async (req, res, next) => {
  try {
    const item = await experienceService.create(req.body);
    res.status(201).json(ApiResponse.created(item));
  } catch (error) { next(error); }
};

const update = async (req, res, next) => {
  try {
    const item = await experienceService.update(req.params.id, req.body);
    res.json(ApiResponse.success(item, 'Experience updated'));
  } catch (error) { next(error); }
};

const remove = async (req, res, next) => {
  try {
    await experienceService.delete(req.params.id);
    res.json(ApiResponse.noContent('Experience deleted'));
  } catch (error) { next(error); }
};

const toggle = async (req, res, next) => {
  try {
    const item = await experienceService.toggle(req.params.id);
    res.json(ApiResponse.success(item, 'Experience toggled'));
  } catch (error) { next(error); }
};

const reorder = async (req, res, next) => {
  try {
    const items = await experienceService.reorder(req.body.items);
    res.json(ApiResponse.success(items, 'Experience reordered'));
  } catch (error) { next(error); }
};

module.exports = { getPublic, getAll, getById, create, update, remove, toggle, reorder };
