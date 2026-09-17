const authService = require('../services/auth.service');
const ApiResponse = require('../utils/ApiResponse');

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    const response = ApiResponse.success(result, 'Login successful');
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const result = await authService.changePassword(req.admin._id, currentPassword, newPassword);
    const response = ApiResponse.success(result);
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const admin = await authService.getMe(req.admin._id);
    const response = ApiResponse.success(admin);
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

module.exports = { login, changePassword, getMe };
