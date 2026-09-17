const testimonialService = require('../services/testimonial.service');
const ApiResponse = require('../utils/ApiResponse');

const getPublic = async (req, res, next) => {
  try {
    const items = await testimonialService.getAll(true);
    res.json(ApiResponse.success(items));
  } catch (error) { next(error); }
};

const getAll = async (req, res, next) => {
  try {
    const items = await testimonialService.getAll();
    res.json(ApiResponse.success(items));
  } catch (error) { next(error); }
};

const getById = async (req, res, next) => {
  try {
    const item = await testimonialService.getById(req.params.id);
    res.json(ApiResponse.success(item));
  } catch (error) { next(error); }
};

const create = async (req, res, next) => {
  try {
    const item = await testimonialService.create(req.body);
    res.status(201).json(ApiResponse.created(item));
  } catch (error) { next(error); }
};

const update = async (req, res, next) => {
  try {
    const item = await testimonialService.update(req.params.id, req.body);
    res.json(ApiResponse.success(item, 'Testimonial updated'));
  } catch (error) { next(error); }
};

const remove = async (req, res, next) => {
  try {
    await testimonialService.delete(req.params.id);
    res.json(ApiResponse.noContent('Testimonial deleted'));
  } catch (error) { next(error); }
};

const toggle = async (req, res, next) => {
  try {
    const item = await testimonialService.toggle(req.params.id);
    res.json(ApiResponse.success(item, 'Testimonial toggled'));
  } catch (error) { next(error); }
};

const reorder = async (req, res, next) => {
  try {
    const items = await testimonialService.reorder(req.body.items);
    res.json(ApiResponse.success(items, 'Testimonials reordered'));
  } catch (error) { next(error); }
};

module.exports = { getPublic, getAll, getById, create, update, remove, toggle, reorder };
