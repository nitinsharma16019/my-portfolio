const credentialService = require('../services/credential.service');
const ApiResponse = require('../utils/ApiResponse');

const getPublic = async (req, res, next) => {
  try {
    res.json(ApiResponse.success(await credentialService.getAll(true)));
  } catch (error) { next(error); }
};

const getAll = async (req, res, next) => {
  try {
    res.json(ApiResponse.success(await credentialService.getAll()));
  } catch (error) { next(error); }
};

const getById = async (req, res, next) => {
  try {
    res.json(ApiResponse.success(await credentialService.getById(req.params.id)));
  } catch (error) { next(error); }
};

const create = async (req, res, next) => {
  try {
    const item = await credentialService.create(req.body);
    res.status(201).json(ApiResponse.created(item));
  } catch (error) { next(error); }
};

const update = async (req, res, next) => {
  try {
    const item = await credentialService.update(req.params.id, req.body);
    res.json(ApiResponse.success(item, 'Entry updated'));
  } catch (error) { next(error); }
};

const remove = async (req, res, next) => {
  try {
    await credentialService.delete(req.params.id);
    res.json(ApiResponse.noContent('Entry deleted'));
  } catch (error) { next(error); }
};

const toggle = async (req, res, next) => {
  try {
    const item = await credentialService.toggle(req.params.id);
    res.json(ApiResponse.success(item, 'Entry toggled'));
  } catch (error) { next(error); }
};

const reorder = async (req, res, next) => {
  try {
    const items = await credentialService.reorder(req.body.items);
    res.json(ApiResponse.success(items, 'Entries reordered'));
  } catch (error) { next(error); }
};

module.exports = { getPublic, getAll, getById, create, update, remove, toggle, reorder };
