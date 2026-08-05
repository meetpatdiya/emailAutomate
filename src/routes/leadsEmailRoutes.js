const express = require('express');
const router = express.Router();
const {
  getEmailsByLeadId,
  getEmailById,
  createEmailLog,
  updateEmailStatus,
  getPendingEmails,
} = require('../controllers/leadsEmailController');

// GET /api/leads-email/pending - Get pending emails for processing
router.get('/pending', getPendingEmails);

// GET /api/leads-email/lead/:leadId - Get all email logs for a lead
router.get('/lead/:leadId', getEmailsByLeadId);

// GET /api/leads-email/:id - Get email log details by EmailId
router.get('/:id', getEmailById);

// POST /api/leads-email - Log new email
router.post('/', createEmailLog);

// PATCH /api/leads-email/:id/status - Update email status / retry / error
router.patch('/:id/status', updateEmailStatus);

module.exports = router;
