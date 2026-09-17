const contactService = require('../services/contact.service');
const inquiryService = require('../services/inquiry.service');
const ApiResponse = require('../utils/ApiResponse');

// Public - get contact info
const getContactInfo = async (req, res, next) => {
  try {
    const info = await contactService.get();
    res.json(ApiResponse.success(info));
  } catch (error) { next(error); }
};

// Public - submit inquiry
const submitInquiry = async (req, res, next) => {
  try {
    const inquiry = await inquiryService.create(req.body);
    res.status(201).json(ApiResponse.created(inquiry, 'Thank you! Your message has been sent successfully.'));
  } catch (error) { next(error); }
};

// Admin - update contact info
const updateContactInfo = async (req, res, next) => {
  try {
    const info = await contactService.upsert(req.body);
    res.json(ApiResponse.success(info, 'Contact info updated'));
  } catch (error) { next(error); }
};

// Admin - list inquiries
const getInquiries = async (req, res, next) => {
  try {
    const result = await inquiryService.getAll(req.query);
    res.json(ApiResponse.success(result));
  } catch (error) { next(error); }
};

// Admin - get single inquiry
const getInquiryById = async (req, res, next) => {
  try {
    const inquiry = await inquiryService.getById(req.params.id);
    res.json(ApiResponse.success(inquiry));
  } catch (error) { next(error); }
};

// Admin - update inquiry status
const updateInquiryStatus = async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body;
    const inquiry = await inquiryService.updateStatus(req.params.id, status, adminNotes);
    res.json(ApiResponse.success(inquiry, 'Inquiry updated'));
  } catch (error) { next(error); }
};

// Admin - delete inquiry
const deleteInquiry = async (req, res, next) => {
  try {
    await inquiryService.delete(req.params.id);
    res.json(ApiResponse.noContent('Inquiry deleted'));
  } catch (error) { next(error); }
};

module.exports = { getContactInfo, submitInquiry, updateContactInfo, getInquiries, getInquiryById, updateInquiryStatus, deleteInquiry };
