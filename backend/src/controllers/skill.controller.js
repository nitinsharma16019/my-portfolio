const skillService = require('../services/skill.service');
const ApiResponse = require('../utils/ApiResponse');

const getPublic = async (req, res, next) => {
  try {
    const skills = await skillService.getAll(true);
    res.json(ApiResponse.success(skills));
  } catch (error) { next(error); }
};

const getAll = async (req, res, next) => {
  try {
    const skills = await skillService.getAll();
    res.json(ApiResponse.success(skills));
  } catch (error) { next(error); }
};

const getById = async (req, res, next) => {
  try {
    const skill = await skillService.getById(req.params.id);
    res.json(ApiResponse.success(skill));
  } catch (error) { next(error); }
};

const create = async (req, res, next) => {
  try {
    const skill = await skillService.create(req.body);
    res.status(201).json(ApiResponse.created(skill));
  } catch (error) { next(error); }
};

const update = async (req, res, next) => {
  try {
    const skill = await skillService.update(req.params.id, req.body);
    res.json(ApiResponse.success(skill, 'Skill category updated'));
  } catch (error) { next(error); }
};

const remove = async (req, res, next) => {
  try {
    await skillService.delete(req.params.id);
    res.json(ApiResponse.noContent('Skill category deleted'));
  } catch (error) { next(error); }
};

const toggle = async (req, res, next) => {
  try {
    const skill = await skillService.toggle(req.params.id);
    res.json(ApiResponse.success(skill, 'Skill category toggled'));
  } catch (error) { next(error); }
};

const reorder = async (req, res, next) => {
  try {
    const skills = await skillService.reorder(req.body.items);
    res.json(ApiResponse.success(skills, 'Skills reordered'));
  } catch (error) { next(error); }
};

module.exports = { getPublic, getAll, getById, create, update, remove, toggle, reorder };
