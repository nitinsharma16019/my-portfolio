const Project = require('../models/Project');
const ProjectCategory = require('../models/ProjectCategory');
const ApiError = require('../utils/ApiError');
const { deleteFromCloudinary } = require('../middleware/upload');

class ProjectService {
  // ---- Public ----
  async getPublic() {
    return Project.find({ isActive: true })
      .populate('category', 'name slug')
      .sort({ displayOrder: 1 });
  }

  async getBySlug(slug) {
    const project = await Project.findOne({ slug, isActive: true }).populate('category', 'name slug');
    if (!project) throw ApiError.notFound('Project not found');
    return project;
  }

  // ---- Admin ----
  async getAll() {
    return Project.find().populate('category', 'name slug').sort({ displayOrder: 1 });
  }

  async getById(id) {
    const project = await Project.findById(id).populate('category', 'name slug');
    if (!project) throw ApiError.notFound('Project not found');
    return project;
  }

  async create(data) {
    const count = await Project.countDocuments();
    data.displayOrder = data.displayOrder ?? count;
    return Project.create(data);
  }

  async update(id, data) {
    const project = await Project.findByIdAndUpdate(id, data, { new: true, runValidators: true }).populate('category', 'name slug');
    if (!project) throw ApiError.notFound('Project not found');
    return project;
  }

  async delete(id) {
    const project = await Project.findById(id);
    if (!project) throw ApiError.notFound('Project not found');

    // Clean up Cloudinary assets
    if (project.thumbnail?.publicId) {
      await deleteFromCloudinary(project.thumbnail.publicId);
    }
    for (const img of project.gallery || []) {
      if (img.publicId) await deleteFromCloudinary(img.publicId);
    }

    await Project.findByIdAndDelete(id);
    return project;
  }

  async toggle(id) {
    const project = await Project.findById(id);
    if (!project) throw ApiError.notFound('Project not found');
    project.isActive = !project.isActive;
    await project.save();
    return project;
  }

  async reorder(items) {
    const ops = items.map((item) => ({
      updateOne: { filter: { _id: item.id }, update: { displayOrder: item.order } },
    }));
    await Project.bulkWrite(ops);
    return this.getAll();
  }

  // ---- Categories ----
  async getCategories() {
    return ProjectCategory.find().sort({ name: 1 });
  }

  async createCategory(data) {
    return ProjectCategory.create(data);
  }

  async deleteCategory(id) {
    const category = await ProjectCategory.findByIdAndDelete(id);
    if (!category) throw ApiError.notFound('Category not found');
    // Remove category reference from projects
    await Project.updateMany({ category: id }, { category: null });
    return category;
  }
}

module.exports = new ProjectService();
