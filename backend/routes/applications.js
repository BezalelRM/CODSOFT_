const express = require('express');
const router = express.Router();
const {
  applyForJob,
  getJobApplications,
  getMyApplications,
  updateApplicationStatus,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/:jobId', protect, authorize('candidate'), upload.single('resume'), applyForJob);
router.get('/job/:jobId', protect, authorize('employer'), getJobApplications);
router.get('/my', protect, authorize('candidate'), getMyApplications);
router.put('/:id/status', protect, authorize('employer'), updateApplicationStatus);

module.exports = router;
