const serviceService = require('../services/service.service');
const ApiResponse = require('../utils/ApiResponse');

const getPublic = async (req, res, next) => {
  try {
    const services = await serviceService.getAll(true);
    res.json(ApiResponse.success(services));
  } catch (error) { next(error); }
};

const getAll = async (req, res, next) => {
  try {
    const services = await serviceService.getAll();
    res.json(ApiResponse.success(services));
  } catch (error) { next(error); }
};

const getById = async (req, res, next) => {
  try {
    const service = await serviceService.getById(req.params.id);
    res.json(ApiResponse.success(service));
  } catch (error) { next(error); }
};

const create = async (req, res, next) => {
  try {
    const service = await serviceService.create(req.body);
    res.status(201).json(ApiResponse.created(service));
  } catch (error) { next(error); }
};

const update = async (req, res, next) => {
  try {
    const service = await serviceService.update(req.params.id, req.body);
    res.json(ApiResponse.success(service, 'Service updated'));
  } catch (error) { next(error); }
};

const remove = async (req, res, next) => {
  try {
    await serviceService.delete(req.params.id);
    res.json(ApiResponse.noContent('Service deleted'));
  } catch (error) { next(error); }
};

const toggle = async (req, res, next) => {
  try {
    const service = await serviceService.toggle(req.params.id);
    res.json(ApiResponse.success(service, 'Service toggled'));
  } catch (error) { next(error); }
};

const reorder = async (req, res, next) => {
  try {
    const services = await serviceService.reorder(req.body.items);
    res.json(ApiResponse.success(services, 'Services reordered'));
  } catch (error) { next(error); }
};

module.exports = { getPublic, getAll, getById, create, update, remove, toggle, reorder };
