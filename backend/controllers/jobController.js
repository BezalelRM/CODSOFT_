const { Op } = require('sequelize');
const { Job, User } = require('../models/index');

// @desc  Get all jobs (search + filters + pagination)
// @route GET /api/jobs
exports.getJobs = async (req, res) => {
  try {
    const { search, location, jobType, category, experienceLevel, page = 1, limit = 10 } = req.query;

    const where = { isActive: true };

    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { company: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
      ];
    }
    if (location) where.location = { [Op.like]: `%${location}%` };
    if (jobType) where.jobType = jobType;
    if (category) where.category = category;
    if (experienceLevel) where.experienceLevel = experienceLevel;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows: jobs } = await Job.findAndCountAll({
      where,
      include: [{ model: User, as: 'employer', attributes: ['id', 'name', 'email', 'companyName', 'companyLogo'] }],
      order: [['isFeatured', 'DESC'], ['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset,
    });

    res.json({
      success: true,
      count: jobs.length,
      total: count,
      pages: Math.ceil(count / parseInt(limit)),
      currentPage: parseInt(page),
      jobs,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get featured jobs
// @route GET /api/jobs/featured
exports.getFeaturedJobs = async (req, res) => {
  try {
    const jobs = await Job.findAll({
      where: { isActive: true, isFeatured: true },
      include: [{ model: User, as: 'employer', attributes: ['id', 'name', 'companyName', 'companyLogo'] }],
      order: [['createdAt', 'DESC']],
      limit: 6,
    });
    res.json({ success: true, jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get single job
// @route GET /api/jobs/:id
exports.getJobById = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id, {
      include: [{
        model: User, as: 'employer',
        attributes: ['id', 'name', 'email', 'companyName', 'companyLogo', 'companyDescription', 'companyWebsite', 'industry'],
      }],
    });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    job.views += 1;
    await job.save();

    res.json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Create job
// @route POST /api/jobs
exports.createJob = async (req, res) => {
  try {
    const job = await Job.create({
      ...req.body,
      employerId: req.user.id,
      company: req.body.company || req.user.companyName,
    });
    res.status(201).json({ success: true, message: 'Job posted successfully', job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Update job
// @route PUT /api/jobs/:id
exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.employerId !== req.user.id)
      return res.status(403).json({ success: false, message: 'Not authorized to update this job' });

    await job.update(req.body);
    res.json({ success: true, message: 'Job updated successfully', job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Delete job
// @route DELETE /api/jobs/:id
exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.employerId !== req.user.id)
      return res.status(403).json({ success: false, message: 'Not authorized to delete this job' });

    await job.destroy();
    res.json({ success: true, message: 'Job deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Employer's own jobs
// @route GET /api/jobs/employer/myjobs
exports.getEmployerJobs = async (req, res) => {
  try {
    const jobs = await Job.findAll({
      where: { employerId: req.user.id },
      order: [['createdAt', 'DESC']],
    });
    res.json({ success: true, count: jobs.length, jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
