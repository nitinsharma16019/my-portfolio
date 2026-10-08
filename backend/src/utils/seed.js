/**
 * Seed Script — Populates MongoDB with initial data from Nitin Sharma's resume.
 * Run: node src/utils/seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Admin = require('../models/Admin');
const Profile = require('../models/Profile');
const Hero = require('../models/Hero');
const About = require('../models/About');
const Service = require('../models/Service');
const SkillCategory = require('../models/SkillCategory');
const Experience = require('../models/Experience');
const Project = require('../models/Project');
const ProjectCategory = require('../models/ProjectCategory');
const ContactInfo = require('../models/ContactInfo');
const logger = require('./logger');

const seedData = async () => {
  try {
    if (!process.env.ADMIN_PASSWORD) {
      throw new Error('ADMIN_PASSWORD env var is required for seeding (no default password).');
    }
    await connectDB();
    logger.info('Starting seed...');

    // ==================== ADMIN ====================
    const existingAdmin = await Admin.findOne({ email: process.env.ADMIN_EMAIL || 'admin@nitinsharma.dev' });
    if (!existingAdmin) {
      await Admin.create({
        name: 'Nitin Sharma',
        email: process.env.ADMIN_EMAIL || 'admin@nitinsharma.dev',
        password: process.env.ADMIN_PASSWORD,
      });
      logger.info('Admin account created');
    } else {
      logger.info('Admin already exists, skipping');
    }

    // ==================== PROFILE ====================
    const existingProfile = await Profile.findOne();
    if (!existingProfile) {
      await Profile.create({
        name: 'Nitin Sharma',
        title: 'Fullstack Developer & Software Consultant',
        shortIntro: 'Fullstack Angular Developer with 4+ years of experience crafting CRMs, real-time communication platforms, admin dashboards, and business applications for companies across industries.',
        email: 'nitinsharma16019@gmail.com',
        phone: '+91-7906952414',
        location: '',
        socialLinks: [
          { platform: 'linkedin', url: 'https://linkedin.com/in/nitin-sharma-2a82b7b6/', icon: 'bi-linkedin', displayOrder: 0 },
          { platform: 'github', url: '', icon: 'bi-github', displayOrder: 1 },
          { platform: 'email', url: 'mailto:nitinsharma16019@gmail.com', icon: 'bi-envelope-fill', displayOrder: 2 },
        ],
      });
      logger.info('Profile created');
    }

    // ==================== HERO ====================
    const existingHero = await Hero.findOne();
    if (!existingHero) {
      await Hero.create({
        heading: 'I Build Scalable Web Applications, Real-Time Platforms & Business Solutions',
        subheading: 'Fullstack Developer & Software Consultant',
        description: 'Transforming complex business requirements into elegant, high-performance web applications. Specialized in Angular, real-time communication, and enterprise CRM systems.',
        primaryCta: { text: 'View My Work', link: '#projects' },
        secondaryCta: { text: "Let's Work Together", link: '#contact' },
        techHighlights: ['Angular', 'TypeScript', 'Node.js', 'WebRTC', 'SignalR', 'MongoDB'],
        isActive: true,
      });
      logger.info('Hero created');
    }

    // ==================== ABOUT ====================
    const existingAbout = await About.findOne();
    if (!existingAbout) {
      await About.create({
        title: 'About Me',
        description: `I'm Nitin Sharma, a Fullstack Developer with over 4 years of professional experience building web applications for businesses across industries. I hold a Master's degree in Computer Applications (MCA) from CDAC, Noida, with a 9.0 CGPA, and I'm certified in Front-end Development from GeeksForGeeks.\n\nMy journey has taken me from building employee management systems and salon portals as an intern, to architecting real-time consultation platforms with video calling, live broadcasts, and complex CRM systems as a fullstack developer.\n\nI specialize in Angular for frontend development and have deep experience with real-time technologies like WebRTC, SignalR, and LiveKit. I've built CRMs, admin dashboards, e-commerce platforms, and business management tools — always focused on delivering clean, scalable, and maintainable code.\n\nWhether you're a startup looking to build your first product or an established business needing a custom web application, I bring the technical depth and professional experience to turn your vision into reality.`,
        highlights: [
          { icon: 'bi-briefcase-fill', title: '4+ Years Experience', description: 'Professional software development across multiple industries' },
          { icon: 'bi-layers-fill', title: 'Fullstack Expertise', description: 'End-to-end development from frontend to backend and database' },
          { icon: 'bi-camera-video-fill', title: 'Real-Time Specialist', description: 'WebRTC, SignalR, LiveKit for live communication platforms' },
          { icon: 'bi-award-fill', title: 'Recognized Performance', description: 'Employee of the Month, top NIMCET rank (1,778 / 45,000)' },
        ],
      });
      logger.info('About created');
    }

    // ==================== SERVICES ====================
    const existingServices = await Service.countDocuments();
    if (existingServices === 0) {
      await Service.insertMany([
        {
          title: 'Angular Web Application Development',
          description: 'Custom single-page applications, server-side rendered apps, and enterprise-grade Angular applications with modern, responsive UI/UX that deliver exceptional user experiences.',
          icon: 'bi-window-stack',
          technologies: ['Angular', 'TypeScript', 'Bootstrap', 'Angular Material', 'PrimeNG', 'SCSS'],
          isActive: true,
          displayOrder: 0,
        },
        {
          title: 'Real-Time Communication Solutions',
          description: 'Live chat, audio/video calling, broadcasting, and WebSocket-driven features for platforms that require instant, reliable communication between users.',
          icon: 'bi-broadcast-pin',
          technologies: ['SignalR', 'WebRTC', 'Twilio', 'LiveKit', 'Socket.io'],
          isActive: true,
          displayOrder: 1,
        },
        {
          title: 'CRM & Business Application Development',
          description: 'Custom CRM portals for customer management, reporting dashboards, workflow automation, and business analytics tailored to your specific business processes.',
          icon: 'bi-diagram-3-fill',
          technologies: ['Angular', 'Node.js', 'MongoDB', 'Express'],
          isActive: true,
          displayOrder: 2,
        },
        {
          title: 'Admin Dashboard & Reporting Panels',
          description: 'Data-rich admin panels with role-based access control, analytics dashboards, real-time reporting, and workflow management systems.',
          icon: 'bi-speedometer2',
          technologies: ['Angular', 'Bootstrap', 'Chart.js', 'REST APIs'],
          isActive: true,
          displayOrder: 3,
        },
        {
          title: 'Cross-Platform Mobile Applications',
          description: 'Progressive Web Apps and hybrid mobile applications that work seamlessly across all devices and platforms, reducing development time and cost.',
          icon: 'bi-phone-fill',
          technologies: ['Ionic', 'Capacitor', 'PWA', 'Angular'],
          isActive: true,
          displayOrder: 4,
        },
        {
          title: 'API Development & Integration',
          description: 'RESTful API development, third-party API integration, and backend services that connect your frontend applications to powerful server-side functionality.',
          icon: 'bi-plug-fill',
          technologies: ['Node.js', 'Express', 'MongoDB', 'Swagger', 'REST'],
          isActive: true,
          displayOrder: 5,
        },
      ]);
      logger.info('Services created');
    }

    // ==================== SKILLS ====================
    const existingSkills = await SkillCategory.countDocuments();
    if (existingSkills === 0) {
      await SkillCategory.insertMany([
        {
          name: 'Frontend',
          icon: 'bi-window-desktop',
          skills: [
            { name: 'Angular' }, { name: 'Angular SSR' }, { name: 'TypeScript' },
            { name: 'JavaScript' }, { name: 'HTML5' }, { name: 'CSS3' }, { name: 'SCSS' },
            { name: 'Bootstrap' }, { name: 'Angular Material' }, { name: 'PrimeNG' },
          ],
          isActive: true, displayOrder: 0,
        },
        {
          name: 'Backend',
          icon: 'bi-server',
          skills: [
            { name: 'Node.js' }, { name: 'Express.js' }, { name: 'REST APIs' },
          ],
          isActive: true, displayOrder: 1,
        },
        {
          name: 'Database',
          icon: 'bi-database-fill',
          skills: [
            { name: 'MySQL' }, { name: 'MongoDB' },
          ],
          isActive: true, displayOrder: 2,
        },
        {
          name: 'Real-Time Communication',
          icon: 'bi-broadcast',
          skills: [
            { name: 'WebRTC' }, { name: 'SignalR' }, { name: 'LiveKit' }, { name: 'Twilio' },
          ],
          isActive: true, displayOrder: 3,
        },
        {
          name: 'Mobile & Cross-Platform',
          icon: 'bi-phone-fill',
          skills: [
            { name: 'Ionic' }, { name: 'Capacitor' }, { name: 'PWA' },
          ],
          isActive: true, displayOrder: 4,
        },
        {
          name: 'Tools & DevOps',
          icon: 'bi-tools',
          skills: [
            { name: 'Git' }, { name: 'VS Code' }, { name: 'Visual Studio' },
            { name: 'Postman' }, { name: 'Swagger' }, { name: 'TFS' },
          ],
          isActive: true, displayOrder: 5,
        },
      ]);
      logger.info('Skills created');
    }

    // ==================== EXPERIENCE ====================
    const existingExp = await Experience.countDocuments();
    if (existingExp === 0) {
      await Experience.insertMany([
        {
          company: 'Orbiqe Technologies Pvt. Ltd.',
          position: 'Fullstack Developer',
          startDate: new Date('2024-05-01'),
          endDate: null,
          isCurrent: true,
          description: 'Building AstroPill — a real-time astrology consultation platform with chat, video calls, live broadcasts, CRM, and admin dashboards.',
          responsibilities: [
            'Developed real-time consultation platform enabling one-to-one chat, audio/video calls, and live broadcasts between customers and astrologers',
            'Built astrologer-side functionality for managing incoming chat and call requests and hosting live broadcasts',
            'Implemented CRM system for customer and astrologer tracking including chat, call, live session, wallet, and payment reports',
            'Created admin-level reporting dashboards for call center assignment workflows, customer wallet recharges, astrologer wallet balances, and payment settlements',
            'Developed astrologer hiring portal supporting onboarding, profile verification, document submission, interview scheduling, and approval workflows',
          ],
          technologies: ['Angular', 'SignalR', 'WebRTC', 'Twilio', 'LiveKit'],
          isActive: true, displayOrder: 0,
        },
        {
          company: 'Afterbricks Consulting Pvt. Ltd.',
          position: 'Frontend Developer',
          startDate: new Date('2023-01-01'),
          endDate: new Date('2024-05-01'),
          isCurrent: false,
          description: 'Built Afterbricks — a home renovation product comparison platform and comprehensive CRM system.',
          responsibilities: [
            'Developed a platform for users to compare, explore, and create collections of home renovation products',
            'Implemented cart functionality with product saving, wishlist, and dealer appointment booking',
            'Designed experience-based browsing system for house spaces and budget-based product recommendations',
            'Built comprehensive CRM portal to manage customers, professionals, dealers, brands, and manufacturers',
            'Implemented modules for budget tracking, offline/online orders, store visits, subscriptions, blogs, and promo codes',
            'Developed approval system for upgrading customer accounts to professional accounts',
          ],
          technologies: ['Angular'],
          isActive: true, displayOrder: 1,
        },
        {
          company: 'Extern Labs Inc.',
          position: 'Jr. Software Engineer',
          startDate: new Date('2022-07-01'),
          endDate: new Date('2022-12-31'),
          isCurrent: false,
          description: 'Built Overwatch task management and SpaceUp-Admin real estate portals.',
          responsibilities: [
            'Developed task and attendance management portal with role-based access control, email notifications, calendar UI, and time tracking dashboard',
            'Built real estate admin portal with CRUD operations for agents, agencies, videos, and property listings',
          ],
          technologies: ['MEAN Stack', 'Angular', 'Node.js', 'MongoDB'],
          isActive: true, displayOrder: 2,
        },
        {
          company: 'Extern Labs Inc.',
          position: 'Software Intern',
          startDate: new Date('2022-02-01'),
          endDate: new Date('2022-07-01'),
          isCurrent: false,
          description: 'Independently built employee management and salon management systems end-to-end.',
          responsibilities: [
            'Developed an employee management system supporting employee creation, updates, deletion, and listing',
            'Built a hair salon management portal with appointment booking, employee salary tracking, inventory management, customer data handling, and billing',
          ],
          technologies: ['MEAN Stack', 'Angular', 'HTML', 'CSS'],
          isActive: true, displayOrder: 3,
        },
      ]);
      logger.info('Experience created');
    }

    // ==================== PROJECT CATEGORIES ====================
    const existingCats = await ProjectCategory.countDocuments();
    let categories = {};
    if (existingCats === 0) {
      const cats = await ProjectCategory.insertMany([
        { name: 'Real-Time Communication', slug: 'real-time-communication', isActive: true },
        { name: 'E-Commerce / Product Discovery', slug: 'ecommerce-product-discovery', isActive: true },
        { name: 'Business Management', slug: 'business-management', isActive: true },
        { name: 'Admin Dashboard', slug: 'admin-dashboard', isActive: true },
      ]);
      cats.forEach((c) => { categories[c.slug] = c._id; });
      logger.info('Project categories created');
    } else {
      const cats = await ProjectCategory.find();
      cats.forEach((c) => { categories[c.slug] = c._id; });
    }

    // ==================== PROJECTS ====================
    const existingProjects = await Project.countDocuments();
    if (existingProjects === 0) {
      await Project.insertMany([
        {
          title: 'AstroPill — Real-Time Consultation Platform',
          slug: 'astropill-consultation-platform',
          shortDescription: 'A full-featured astrology consultation platform with real-time chat, video calls, live broadcasts, CRM, and admin dashboards.',
          fullDescription: 'AstroPill is a comprehensive astrology consultation platform that connects customers with astrologers through multiple real-time communication channels. The platform handles the complete lifecycle from customer onboarding to session management, payments, and reporting.',
          problem: 'The client needed a platform where customers could connect with astrologers via real-time chat, audio/video calls, and live broadcasts with integrated payment and session management.',
          solution: 'Built a full-featured consultation platform with real-time communication, CRM dashboards, call center workflows, wallet management, and an astrologer onboarding portal.',
          features: [
            'Real-time one-to-one chat between customers and astrologers',
            'Audio/video calling with WebRTC and Twilio integration',
            'Live broadcast hosting for astrologers',
            'CRM system with customer & astrologer tracking',
            'Admin dashboards for call center assignment workflows',
            'Wallet management with recharges, balances, and settlements',
            'Astrologer hiring portal with onboarding and approval workflows',
            'Profile verification and document submission system',
          ],
          myContribution: 'As Fullstack Developer, I designed and implemented the frontend architecture, built all real-time communication features, developed the CRM modules, and created admin-level reporting dashboards. Team size: 4.',
          technologies: ['Angular', 'SignalR', 'WebRTC', 'Twilio', 'LiveKit'],
          category: categories['real-time-communication'] || null,
          isFeatured: true, isActive: true, displayOrder: 0,
        },
        {
          title: 'Afterbricks — Home Renovation Platform',
          slug: 'afterbricks-home-renovation',
          shortDescription: 'A product comparison and exploration platform for home renovation with comprehensive CRM for managing the business ecosystem.',
          fullDescription: 'Afterbricks is a dual-purpose platform: a consumer-facing product discovery experience for home renovation and a comprehensive CRM for managing the entire business ecosystem of customers, dealers, professionals, and manufacturers.',
          problem: 'Users needed an intuitive way to compare, explore, and collect home renovation products, and book dealer appointments — while businesses needed a CRM to manage the entire ecosystem.',
          solution: 'Built a product exploration platform with experience-based browsing, budget recommendations, cart functionality, and a comprehensive CRM for managing all stakeholder types.',
          features: [
            'Product comparison and collections',
            'Experience-based browsing system for house spaces',
            'Budget-based product recommendations',
            'Cart functionality with save-for-later',
            'Dealer appointment booking for in-store purchases',
            'CRM portal for customers, professionals, dealers, brands, and manufacturers',
            'Budget tracking, offline/online orders, store visits',
            'Subscription management, blogs, and promo codes',
            'Account upgrade approval system',
          ],
          myContribution: 'As Frontend Developer, I implemented the entire frontend including the product exploration platform, CRM portal, and all business management modules. Team size: 3.',
          technologies: ['Angular'],
          category: categories['ecommerce-product-discovery'] || null,
          isFeatured: true, isActive: true, displayOrder: 1,
        },
        {
          title: 'Overwatch — Task & Attendance Management',
          slug: 'overwatch-task-management',
          shortDescription: 'A centralized task management and attendance tracking portal with role-based access control and real-time notifications.',
          fullDescription: 'Overwatch is a comprehensive task and attendance management system designed for organizations that need centralized team coordination, time tracking, and role-based access control.',
          problem: 'The organization needed a centralized system for task management, attendance tracking, and team coordination with role-based access.',
          solution: 'Built a management portal with RBAC, calendar UI, time tracking, email notifications, and comprehensive attendance management.',
          features: [
            'Role-based access control (RBAC)',
            'Calendar UI for scheduling',
            'Time tracking dashboard',
            'Email notifications',
            'Attendance management',
            'Task assignment and tracking',
          ],
          myContribution: 'As Jr. Software Engineer, I developed core modules for task management and attendance tracking. Team size: 2.',
          technologies: ['MEAN Stack', 'Angular', 'Node.js', 'MongoDB'],
          category: categories['business-management'] || null,
          isFeatured: true, isActive: true, displayOrder: 2,
        },
        {
          title: 'SpaceUp-Admin — Real Estate Admin Portal',
          slug: 'spaceup-admin-real-estate',
          shortDescription: 'A comprehensive admin portal for managing real estate operations including agents, agencies, property listings, and videos.',
          fullDescription: 'SpaceUp-Admin is a real estate administration portal designed to manage the complete operations of a real estate company, from agent management to property listing administration.',
          problem: 'A real estate company needed an admin panel to manage agents, agencies, videos, and property listings efficiently.',
          solution: 'Built a comprehensive admin portal with CRUD operations for all real estate entities including agents, agencies, videos, and property listings.',
          features: [
            'Agent and agency management',
            'Property listing management',
            'Video content management',
            'Full CRUD operations',
            'Admin dashboard',
          ],
          myContribution: 'As Jr. Software Engineer, I designed and built the admin interface and data management modules. Team size: 2.',
          technologies: ['MEAN Stack', 'Angular', 'Node.js', 'MongoDB'],
          category: categories['admin-dashboard'] || null,
          isFeatured: false, isActive: true, displayOrder: 3,
        },
        {
          title: 'Salon & Employee Management Systems',
          slug: 'salon-employee-management',
          shortDescription: 'Two interconnected business management systems — employee management and salon operations with appointment booking, billing, and inventory.',
          fullDescription: 'A dual management system built independently: an employee management system for standard HR operations and a salon management portal with complete business operation support.',
          problem: 'Businesses needed digital tools for employee management and salon operations including appointments, billing, and inventory.',
          solution: 'Built two interconnected management systems — an employee management system and a salon management portal with appointment booking, salary tracking, and billing.',
          features: [
            'Employee CRUD operations',
            'Appointment booking system',
            'Employee salary tracking',
            'Inventory management',
            'Customer data handling',
            'Billing and invoicing',
          ],
          myContribution: 'As Software Intern, I independently built both systems end-to-end. Team size: 1.',
          technologies: ['MEAN Stack', 'Angular', 'HTML', 'CSS'],
          category: categories['business-management'] || null,
          isFeatured: false, isActive: true, displayOrder: 4,
        },
      ]);
      logger.info('Projects created');
    }

    // ==================== CONTACT INFO ====================
    const existingContact = await ContactInfo.findOne();
    if (!existingContact) {
      await ContactInfo.create({
        email: 'nitinsharma16019@gmail.com',
        phone: '+91-7906952414',
        location: '',
        availabilityStatus: 'Available for Freelance Projects',
      });
      logger.info('Contact info created');
    }

    logger.info('Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    logger.error('Seed failed', { error: error.message, stack: error.stack });
    process.exit(1);
  }
};

seedData();
