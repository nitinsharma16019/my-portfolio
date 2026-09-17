const Testimonial = require('../models/Testimonial');
const ApiError = require('../utils/ApiError');

class TestimonialService {
  async getAll(activeOnly = false) {
    const filter = activeOnly ? { isActive: true } : {};
    return Testimonial.find(filter).sort({ displayOrder: 1 });
  }

  async getById(id) {
    const t = await Testimonial.findById(id);
    if (!t) throw ApiError.notFound('Testimonial not found');
    return t;
  }

  async create(data) {
    const count = await Testimonial.countDocuments();
    data.displayOrder = data.displayOrder ?? count;
    return Testimonial.create(data);
  }

  async update(id, data) {
    const t = await Testimonial.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    if (!t) throw ApiError.notFound('Testimonial not found');
    return t;
  }

  async delete(id) {
    const t = await Testimonial.findByIdAndDelete(id);
    if (!t) throw ApiError.notFound('Testimonial not found');
    return t;
  }

  async toggle(id) {
    const t = await Testimonial.findById(id);
    if (!t) throw ApiError.notFound('Testimonial not found');
    t.isActive = !t.isActive;
    await t.save();
    return t;
  }

  async reorder(items) {
    const ops = items.map((item) => ({
      updateOne: { filter: { _id: item.id }, update: { displayOrder: item.order } },
    }));
    await Testimonial.bulkWrite(ops);
    return this.getAll();
  }
}

module.exports = new TestimonialService();
