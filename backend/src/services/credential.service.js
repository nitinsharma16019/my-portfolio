const Credential = require('../models/Credential');
const ApiError = require('../utils/ApiError');

class CredentialService {
  async getAll(activeOnly = false) {
    const filter = activeOnly ? { isActive: true } : {};
    return Credential.find(filter).sort({ displayOrder: 1, endDate: -1 });
  }

  async getById(id) {
    const item = await Credential.findById(id);
    if (!item) throw ApiError.notFound('Entry not found');
    return item;
  }

  async create(data) {
    const count = await Credential.countDocuments();
    data.displayOrder = data.displayOrder ?? count;
    return Credential.create(data);
  }

  async update(id, data) {
    const item = await Credential.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    if (!item) throw ApiError.notFound('Entry not found');
    return item;
  }

  async delete(id) {
    const item = await Credential.findByIdAndDelete(id);
    if (!item) throw ApiError.notFound('Entry not found');
    return item;
  }

  async toggle(id) {
    const item = await Credential.findById(id);
    if (!item) throw ApiError.notFound('Entry not found');
    item.isActive = !item.isActive;
    await item.save();
    return item;
  }

  async reorder(items) {
    const ops = (items || []).map((item) => ({
      updateOne: { filter: { _id: item.id }, update: { displayOrder: item.order } },
    }));
    if (ops.length) await Credential.bulkWrite(ops);
    return this.getAll();
  }
}

module.exports = new CredentialService();
