const express = require('express');
const router = express.Router();
const {
  getAllLeads,
  getLeadById,
  createLead,
  updateLead,
  updateLeadStatus,
  deleteLead,
} = require('../controllers/leadsController');

// GET /api/leads - Fetch all leads (query status, page, limit)
router.get('/', getAllLeads);

// GET /api/leads/:id - Fetch single lead by ID with email history
router.get('/:id', getLeadById);

// POST /api/leads - Create new lead
router.post('/', createLead);

// PUT /api/leads/:id - Update lead details
router.put('/:id', updateLead);

// PATCH /api/leads/:id/status - Update lead ProcessingStatus
router.patch('/:id/status', updateLeadStatus);

// DELETE /api/leads/:id - Delete lead
router.delete('/:id', deleteLead);

module.exports = router;
