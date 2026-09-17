const Service = require('../models/Service');
const ApiError = require('../utils/ApiError');

class ServiceService {
  async getAll(activeOnly = false) {
    const filter = activeOnly ? { isActive: true } : {};
    return Service.find(filter).sort({ displayOrder: 1 });
  }

  async getById(id) {
    const service = await Service.findById(id);
    if (!service) throw ApiError.notFound('Service not found');
    return service;
  }

  async create(data) {
    const count = await Service.countDocuments();
    data.displayOrder = data.displayOrder ?? count;
    return Service.create(data);
  }

  async update(id, data) {
    const service = await Service.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    if (!service) throw ApiError.notFound('Service not found');
    return service;
  }

  async delete(id) {
    const service = await Service.findByIdAndDelete(id);
    if (!service) throw ApiError.notFound('Service not found');
    return service;
  }

  async toggle(id) {
    const service = await Service.findById(id);
    if (!service) throw ApiError.notFound('Service not found');
    service.isActive = !service.isActive;
    await service.save();
    return service;
  }

  async reorder(items) {
    const ops = items.map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { displayOrder: item.order },
      },
    }));
    await Service.bulkWrite(ops);
    return this.getAll();
  }
}

module.exports = new ServiceService();
