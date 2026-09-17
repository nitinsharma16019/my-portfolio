const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const ApiError = require('../utils/ApiError');

class AuthService {
  async login(email, password) {
    const admin = await Admin.findOne({ email });
    if (!admin) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const token = jwt.sign({ id: admin._id, role: admin.role }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });

    return { token, admin: admin.toJSON() };
  }

  async changePassword(adminId, currentPassword, newPassword) {
    const admin = await Admin.findById(adminId);
    if (!admin) {
      throw ApiError.notFound('Admin not found');
    }

    const isMatch = await admin.comparePassword(currentPassword);
    if (!isMatch) {
      throw ApiError.badRequest('Current password is incorrect');
    }

    admin.password = newPassword;
    await admin.save();
    return { message: 'Password changed successfully' };
  }

  async getMe(adminId) {
    const admin = await Admin.findById(adminId).select('-password');
    if (!admin) {
      throw ApiError.notFound('Admin not found');
    }
    return admin;
  }
}

module.exports = new AuthService();
