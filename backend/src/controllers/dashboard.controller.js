const Project = require('../models/Project');
const Service = require('../models/Service');
const SkillCategory = require('../models/SkillCategory');
const Experience = require('../models/Experience');
const Inquiry = require('../models/Inquiry');
const Testimonial = require('../models/Testimonial');
const Credential = require('../models/Credential');
const ApiResponse = require('../utils/ApiResponse');

const TREND_MONTHS = 6;

const getStats = async (req, res, next) => {
  try {
    // Start of the month TREND_MONTHS-1 months ago (UTC) for the inquiry trend chart
    const now = new Date();
    const trendStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (TREND_MONTHS - 1), 1));

    const [projects, services, skills, experience, testimonials, inquiryStats, recentInquiries, trendRaw, credentials] = await Promise.all([
      Project.countDocuments(),
      Service.countDocuments(),
      SkillCategory.countDocuments(),
      Experience.countDocuments(),
      Testimonial.countDocuments(),
      Inquiry.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Inquiry.find().sort({ createdAt: -1 }).limit(5).lean(),
      Inquiry.aggregate([
        { $match: { createdAt: { $gte: trendStart } } },
        { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, count: { $sum: 1 } } },
      ]),
      Credential.countDocuments(),
    ]);

    // Fill every month in the window (including empty ones) — oldest first
    const inquiryTrend = [];
    for (let i = 0; i < TREND_MONTHS; i++) {
      const d = new Date(Date.UTC(trendStart.getUTCFullYear(), trendStart.getUTCMonth() + i, 1));
      const y = d.getUTCFullYear();
      const m = d.getUTCMonth() + 1;
      const hit = trendRaw.find((t) => t._id.y === y && t._id.m === m);
      inquiryTrend.push({ month: `${y}-${String(m).padStart(2, '0')}`, count: hit ? hit.count : 0 });
    }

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
      inquiryTrend,
      credentials,
    }));
  } catch (error) { next(error); }
};

module.exports = { getStats };
