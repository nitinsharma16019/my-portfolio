module.exports = {
  INQUIRY_STATUSES: ['new', 'contacted', 'in_progress', 'completed', 'archived'],
  PROJECT_TYPES: ['Web Application', 'Mobile App', 'CRM', 'Admin Dashboard', 'API Development', 'E-Commerce', 'Real-Time App', 'Other'],
  BUDGET_RANGES: ['Under $1,000', '$1,000 - $5,000', '$5,000 - $10,000', '$10,000 - $25,000', '$25,000+', 'Not Sure'],
  SOCIAL_PLATFORMS: ['linkedin', 'github', 'twitter', 'facebook', 'instagram', 'youtube', 'dribbble', 'behance', 'medium', 'stackoverflow', 'website'],
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'],
  ALLOWED_DOC_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  CLOUDINARY_FOLDERS: {
    PROFILE: 'portfolio/profile',
    PROJECTS: 'portfolio/projects',
    CERTIFICATES: 'portfolio/certificates',
    RESUME: 'portfolio/resume',
    GENERAL: 'portfolio/general',
  },
};
