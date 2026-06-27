const { Application, Job, User } = require('../models/index');
const sendEmail = require('../utils/sendEmail');

// @desc  Apply for a job
// @route POST /api/applications/:jobId
exports.applyForJob = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.jobId, {
      include: [{ model: User, as: 'employer', attributes: ['id', 'email', 'name', 'companyName'] }],
    });

    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (!job.isActive) return res.status(400).json({ success: false, message: 'This job is no longer accepting applications' });

    // Duplicate check
    const existing = await Application.findOne({
      where: { jobId: req.params.jobId, candidateId: req.user.id },
    });
    if (existing) return res.status(400).json({ success: false, message: 'You have already applied for this job' });

    if (!req.file) return res.status(400).json({ success: false, message: 'Please upload your resume' });

    const application = await Application.create({
      jobId: req.params.jobId,
      candidateId: req.user.id,
      resume: `uploads/resumes/${req.file.filename}`,
      coverLetter: req.body.coverLetter || null,
    });


    await job.increment('applicationCount');


    sendEmail({
      to: req.user.email,
      subject: `Application Submitted – ${job.title} at ${job.company}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2 style="color:#2563eb;">Application Submitted!</h2>
        <p>Hi ${req.user.name},</p>
        <p>Your application for <strong>${job.title}</strong> at <strong>${job.company}</strong> has been received.</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;">
          <tr><td style="padding:8px;background:#f3f4f6;font-weight:bold;">Position</td><td style="padding:8px;">${job.title}</td></tr>
          <tr><td style="padding:8px;background:#f3f4f6;font-weight:bold;">Company</td><td style="padding:8px;">${job.company}</td></tr>
          <tr><td style="padding:8px;background:#f3f4f6;font-weight:bold;">Location</td><td style="padding:8px;">${job.location}</td></tr>
          <tr><td style="padding:8px;background:#f3f4f6;font-weight:bold;">Type</td><td style="padding:8px;">${job.jobType}</td></tr>
        </table>
        <p>Good luck!</p>
      </div>`,
    }).catch(console.error);

  
    sendEmail({
      to: job.employer.email,
      subject: `New Application – ${job.title}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2 style="color:#2563eb;">New Application Received</h2>
        <p>Hi ${job.employer.name},</p>
        <p><strong>${req.user.name}</strong> (${req.user.email}) applied for <strong>${job.title}</strong>.</p>
      </div>`,
    }).catch(console.error);

    res.status(201).json({ success: true, message: 'Application submitted successfully', application });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError')
      return res.status(400).json({ success: false, message: 'You have already applied for this job' });
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Employer views applicants for a job
// @route GET /api/applications/job/:jobId
exports.getJobApplications = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.employerId !== req.user.id)
      return res.status(403).json({ success: false, message: 'Not authorized' });

    const applications = await Application.findAll({
      where: { jobId: req.params.jobId },
      include: [{
        model: User, as: 'candidate',
        attributes: ['id', 'name', 'email', 'phone', 'location', 'bio', 'skills', 'experience', 'education', 'resume'],
      }],
      order: [['createdAt', 'DESC']],
    });

    res.json({ success: true, count: applications.length, applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Candidate's own applications
// @route GET /api/applications/my
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.findAll({
      where: { candidateId: req.user.id },
      include: [{
        model: Job, as: 'job',
        attributes: ['id', 'title', 'company', 'location', 'jobType', 'salaryMin', 'salaryMax', 'isActive'],
      }],
      order: [['createdAt', 'DESC']],
    });
    res.json({ success: true, count: applications.length, applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Employer updates application status
// @route PUT /api/applications/:id/status
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;

    const application = await Application.findByPk(req.params.id, {
      include: [
        { model: Job, as: 'job' },
        { model: User, as: 'candidate', attributes: ['id', 'name', 'email'] },
      ],
    });

    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    if (application.job.employerId !== req.user.id)
      return res.status(403).json({ success: false, message: 'Not authorized' });

    await application.update({ status, notes: notes || application.notes });

    const msgs = {
      reviewed: 'Your application is being reviewed.',
      shortlisted: 'Congratulations! You have been shortlisted.',
      rejected: 'Unfortunately your application was not selected at this time.',
      hired: '🎉 Congratulations! You have been hired!',
    };

    sendEmail({
      to: application.candidate.email,
      subject: `Application Status Update – ${application.job.title}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2 style="color:#2563eb;">Application Status Update</h2>
        <p>Hi ${application.candidate.name},</p>
        <p>Your application for <strong>${application.job.title}</strong> at <strong>${application.job.company}</strong> has been updated.</p>
        <p style="font-size:18px;font-weight:bold;color:${status==='hired'?'#16a34a':status==='rejected'?'#dc2626':'#2563eb'};">
          Status: ${status.charAt(0).toUpperCase() + status.slice(1)}
        </p>
        <p>${msgs[status] || ''}</p>
        ${notes ? `<p><strong>Note:</strong> ${notes}</p>` : ''}
      </div>`,
    }).catch(console.error);

    res.json({ success: true, message: 'Status updated', application });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
