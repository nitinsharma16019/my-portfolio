const projectService = require('../services/project.service');
const ApiResponse = require('../utils/ApiResponse');

// Public
const getPublic = async (req, res, next) => {
  try {
    const projects = await projectService.getPublic();
    res.json(ApiResponse.success(projects));
  } catch (error) { next(error); }
};

const getBySlug = async (req, res, next) => {
  try {
    const project = await projectService.getBySlug(req.params.slug);
    res.json(ApiResponse.success(project));
  } catch (error) { next(error); }
};

// Admin
const getAll = async (req, res, next) => {
  try {
    const projects = await projectService.getAll();
    res.json(ApiResponse.success(projects));
  } catch (error) { next(error); }
};

const getById = async (req, res, next) => {
  try {
    const project = await projectService.getById(req.params.id);
    res.json(ApiResponse.success(project));
  } catch (error) { next(error); }
};

const create = async (req, res, next) => {
  try {
    const project = await projectService.create(req.body);
    res.status(201).json(ApiResponse.created(project));
  } catch (error) { next(error); }
};

const update = async (req, res, next) => {
  try {
    const project = await projectService.update(req.params.id, req.body);
    res.json(ApiResponse.success(project, 'Project updated'));
  } catch (error) { next(error); }
};

const remove = async (req, res, next) => {
  try {
    await projectService.delete(req.params.id);
    res.json(ApiResponse.noContent('Project deleted'));
  } catch (error) { next(error); }
};

const toggle = async (req, res, next) => {
  try {
    const project = await projectService.toggle(req.params.id);
    res.json(ApiResponse.success(project, 'Project toggled'));
  } catch (error) { next(error); }
};

const reorder = async (req, res, next) => {
  try {
    const projects = await projectService.reorder(req.body.items);
    res.json(ApiResponse.success(projects, 'Projects reordered'));
  } catch (error) { next(error); }
};

// Categories
const getCategories = async (req, res, next) => {
  try {
    const categories = await projectService.getCategories();
    res.json(ApiResponse.success(categories));
  } catch (error) { next(error); }
};

const createCategory = async (req, res, next) => {
  try {
    const category = await projectService.createCategory(req.body);
    res.status(201).json(ApiResponse.created(category));
  } catch (error) { next(error); }
};

const deleteCategory = async (req, res, next) => {
  try {
    await projectService.deleteCategory(req.params.id);
    res.json(ApiResponse.noContent('Category deleted'));
  } catch (error) { next(error); }
};

module.exports = { getPublic, getBySlug, getAll, getById, create, update, remove, toggle, reorder, getCategories, createCategory, deleteCategory };
