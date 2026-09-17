const Project = require('../models/Project');
const Service = require('../models/Service');
const SkillCategory = require('../models/SkillCategory');
const Experience = require('../models/Experience');
const Inquiry = require('../models/Inquiry');
const Testimonial = require('../models/Testimonial');
const ApiResponse = require('../utils/ApiResponse');

const getStats = async (req, res, next) => {
  try {
    const [projects, services, skills, experience, testimonials, inquiryStats, recentInquiries] = await Promise.all([
      Project.countDocuments(),
      Service.countDocuments(),
      SkillCategory.countDocuments(),
      Experience.countDocuments(),
      Testimonial.countDocuments(),
      Inquiry.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Inquiry.find().sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    const inquiryCounts = { total: 0, new: 0, contacted: 0, in_progress: 0, completed: 0, archived: 0 };
    inquiryStats.forEach((s) => {
      inquiryCounts[s._id] = s.count;
      inquiryCounts.total += s.count;
    });

    res.json(ApiResponse.success({
      projects,
      services,
      skills,
      experience,
      testimonials,
      inquiries: inquiryCounts,
      recentInquiries,
    }));
  } catch (error) { next(error); }
};

module.exports = { getStats };
