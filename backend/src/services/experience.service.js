const Experience = require('../models/Experience');
const ApiError = require('../utils/ApiError');

class ExperienceService {
  async getAll(activeOnly = false) {
    const filter = activeOnly ? { isActive: true } : {};
    return Experience.find(filter).sort({ displayOrder: 1 });
  }

  async getById(id) {
    const exp = await Experience.findById(id);
    if (!exp) throw ApiError.notFound('Experience not found');
    return exp;
  }

  async create(data) {
    const count = await Experience.countDocuments();
    data.displayOrder = data.displayOrder ?? count;
    return Experience.create(data);
  }

  async update(id, data) {
    const exp = await Experience.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    if (!exp) throw ApiError.notFound('Experience not found');
    return exp;
  }

  async delete(id) {
    const exp = await Experience.findByIdAndDelete(id);
    if (!exp) throw ApiError.notFound('Experience not found');
    return exp;
  }

  async toggle(id) {
    const exp = await Experience.findById(id);
    if (!exp) throw ApiError.notFound('Experience not found');
    exp.isActive = !exp.isActive;
    await exp.save();
    return exp;
  }

  async reorder(items) {
    const ops = items.map((item) => ({
      updateOne: { filter: { _id: item.id }, update: { displayOrder: item.order } },
    }));
    await Experience.bulkWrite(ops);
    return this.getAll();
  }
}

module.exports = new ExperienceService();
