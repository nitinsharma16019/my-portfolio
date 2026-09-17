const Inquiry = require('../models/Inquiry');
const ApiError = require('../utils/ApiError');

class InquiryService {
  async create(data) {
    return Inquiry.create(data);
  }

  async getAll(query = {}) {
    const { status, search, page = 1, limit = 20 } = query;
    const filter = {};

    if (status && status !== 'all') filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Inquiry.countDocuments(filter);
    const inquiries = await Inquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    return {
      inquiries,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getById(id) {
    const inquiry = await Inquiry.findById(id);
    if (!inquiry) throw ApiError.notFound('Inquiry not found');
    return inquiry;
  }

  async updateStatus(id, status, adminNotes) {
    const update = { status };
    if (adminNotes !== undefined) update.adminNotes = adminNotes;

    const inquiry = await Inquiry.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    if (!inquiry) throw ApiError.notFound('Inquiry not found');
    return inquiry;
  }

  async delete(id) {
    const inquiry = await Inquiry.findByIdAndDelete(id);
    if (!inquiry) throw ApiError.notFound('Inquiry not found');
    return inquiry;
  }

  async getRecent(limit = 5) {
    return Inquiry.find().sort({ createdAt: -1 }).limit(limit);
  }

  async getStats() {
    const total = await Inquiry.countDocuments();
    const newCount = await Inquiry.countDocuments({ status: 'new' });
    return { total, new: newCount };
  }
}

module.exports = new InquiryService();
