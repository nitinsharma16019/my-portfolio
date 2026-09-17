const SkillCategory = require('../models/SkillCategory');
const ApiError = require('../utils/ApiError');

class SkillService {
  async getAll(activeOnly = false) {
    const filter = activeOnly ? { isActive: true } : {};
    return SkillCategory.find(filter).sort({ displayOrder: 1 });
  }

  async getById(id) {
    const category = await SkillCategory.findById(id);
    if (!category) throw ApiError.notFound('Skill category not found');
    return category;
  }

  async create(data) {
    const count = await SkillCategory.countDocuments();
    data.displayOrder = data.displayOrder ?? count;
    return SkillCategory.create(data);
  }

  async update(id, data) {
    const category = await SkillCategory.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    if (!category) throw ApiError.notFound('Skill category not found');
    return category;
  }

  async delete(id) {
    const category = await SkillCategory.findByIdAndDelete(id);
    if (!category) throw ApiError.notFound('Skill category not found');
    return category;
  }

  async toggle(id) {
    const category = await SkillCategory.findById(id);
    if (!category) throw ApiError.notFound('Skill category not found');
    category.isActive = !category.isActive;
    await category.save();
    return category;
  }

  async reorder(items) {
    const ops = items.map((item) => ({
      updateOne: { filter: { _id: item.id }, update: { displayOrder: item.order } },
    }));
    await SkillCategory.bulkWrite(ops);
    return this.getAll();
  }
}

module.exports = new SkillService();
