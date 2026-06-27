/**
 * Run this script to seed the database with 100 sample jobs:
 *   node database/seedJobs.js
 */
require('dotenv').config();
const sequelize = require('./connection');
const User = require('../models/User');
const Job = require('../models/Job');
const bcrypt = require('bcryptjs');

const jobTitles = [
  'Software Engineer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
  'Data Scientist', 'Machine Learning Engineer', 'Product Manager', 'UX Designer',
  'UI Designer', 'DevOps Engineer', 'Cloud Architect', 'Security Analyst',
  'Mobile App Developer', 'Android Developer', 'iOS Developer', 'QA Automation Engineer',
  'Data Analyst', 'Business Analyst', 'Project Manager', 'Systems Administrator',
  'Network Engineer', 'IT Support Specialist', 'Digital Marketing Manager', 'SEO Specialist',
  'Content Strategist', 'Social Media Manager', 'Sales Executive', 'Account Manager',
  'Financial Analyst', 'Graphic Designer', 'Technical Writer', 'Database Administrator'
];

const companies = [
  'TechGiant Solutions', 'InnovateSoft', 'Global Connect Inc.', 'Future Systems',
  'Creative Designs Studio', 'NexGen Technology', 'FastTrack Logistics', 'Alpha Finance',
  'Blue Horizon Media', 'Quantum Computing Corp', 'Silver Lining Software', 'Apex Analytics'
];

const locations = [
  'New York, NY', 'San Francisco, CA', 'Austin, TX', 'Remote', 'London, UK',
  'Berlin, Germany', 'Toronto, ON', 'Sydney, Australia', 'Bangalore, India',
  'Seattle, WA', 'Chicago, IL', 'Boston, MA', 'Singapore', 'Dublin, Ireland'
];

const categories = [
  'Technology', 'Marketing', 'Sales', 'Finance', 'Healthcare',
  'Education', 'Design', 'Engineering', 'Human Resources', 'Other'
];

const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote', 'Freelance'];
const experienceLevels = ['Entry', 'Mid', 'Senior', 'Lead', 'Executive'];

(async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL connected for seeding');

    // 1. Create or find an employer
    let employer = await User.findOne({ where: { email: 'employer@sample.com' } });
    if (!employer) {
      console.log('Creating sample employer user...');
      employer = await User.create({
        name: 'Sample Employer',
        email: 'employer@sample.com',
        password: 'password123', // Will be hashed by hook
        role: 'employer',
        companyName: 'Sample Tech Corp',
        companyDescription: 'A sample tech company for testing.',
        industry: 'Technology'
      });
    }

    // 2. Clear existing jobs (Optional - comment out if you want to keep them)
    // await Job.destroy({ where: {}, truncate: true });

    // 3. Generate 100 jobs
    const jobs = [];
    for (let i = 1; i <= 100; i++) {
      const title = jobTitles[Math.floor(Math.random() * jobTitles.length)];
      const company = companies[Math.floor(Math.random() * companies.length)];
      const location = locations[Math.floor(Math.random() * locations.length)];
      const category = categories[Math.floor(Math.random() * categories.length)];
      const jobType = jobTypes[Math.floor(Math.random() * jobTypes.length)];
      const experienceLevel = experienceLevels[Math.floor(Math.random() * experienceLevels.length)];
      
      const salaryMin = 50000 + Math.floor(Math.random() * 50000);
      const salaryMax = salaryMin + 20000 + Math.floor(Math.random() * 30000);

      jobs.push({
        title: `${title} #${i}`,
        description: `This is a sample description for the ${title} position at ${company}. We are looking for a dedicated professional to join our team in ${location}.`,
        requirements: '• 3+ years of experience\n• Strong communication skills\n• Proficient in relevant technologies\n• Team player',
        responsibilities: '• Developing new features\n• Maintaining existing codebase\n• Collaborating with cross-functional teams\n• Mentoring junior developers',
        company,
        companyDescription: `${company} is a leading provider in its industry, focusing on innovation and excellence.`,
        location,
        jobType,
        category,
        salaryMin,
        salaryMax,
        salaryCurrency: 'USD',
        salaryPeriod: 'yearly',
        skills: ['JavaScript', 'React', 'Node.js', 'SQL'],
        experienceLevel,
        isFeatured: Math.random() > 0.8,
        employerId: employer.id,
        applicationDeadline: new Date(Date.now() + (30 + Math.random() * 60) * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      });
    }

    console.log(`Seeding 100 jobs...`);
    await Job.bulkCreate(jobs);
    console.log('✅ 100 sample jobs seeded successfully!');
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
    process.exit(1);
  }
})();