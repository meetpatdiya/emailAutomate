const { getPool, sql } = require('../config/db');

const ALLOWED_EMAIL_STATUSES = [
  'Pending',
  'Sent',
  'Opened',
  'Clicked',
  'Replied',
  'Unsubscribed',
  'Failed',
];

const ALLOWED_EMAIL_TYPES = [
  'Introduction',
  'Followup1',
  'Followup2',
];

/**
 * Get all email logs for a specific LeadId
 * GET /api/leads-email/lead/:leadId
 */
const getEmailsByLeadId = async (req, res) => {
  try {
    const { leadId } = req.params;
    const pool = await getPool();
    const request = pool.request();

    request.input('LeadId', sql.BigInt, leadId);

    const result = await request.query(
      'SELECT * FROM LeadsEmail WHERE LeadId = @LeadId ORDER BY Sequence ASC'
    );

    return res.status(200).json({
      success: true,
      data: result.recordset,
    });
  } catch (error) {
    console.error('Error fetching lead emails:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Get single email record by EmailId
 * GET /api/leads-email/:id
 */
const getEmailById = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await getPool();
    const request = pool.request();

    request.input('EmailId', sql.BigInt, id);

    const result = await request.query('SELECT * FROM LeadsEmail WHERE EmailId = @EmailId');

    if (result.recordset.length === 0) {
      return res.status(404).json({ success: false, error: 'Email record not found' });
    }

    return res.status(200).json({
      success: true,
      data: result.recordset[0],
    });
  } catch (error) {
    console.error('Error fetching email details:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Create a new email queue entry for a lead
 * POST /api/leads-email
 */
const createEmailLog = async (req, res) => {
  try {
    const {
      LeadId,
      LeadEmail,
      Sequence,
      Status = 'Pending',
      EmailType,
      EmailContent,
    } = req.body;

    if (!LeadId || !LeadEmail || Sequence === undefined || !EmailType) {
      return res.status(400).json({
        success: false,
        error: 'LeadId, LeadEmail, Sequence, and EmailType are required.',
      });
    }

    if (!ALLOWED_EMAIL_TYPES.includes(EmailType)) {
      return res.status(400).json({
        success: false,
        error: `Invalid EmailType. Allowed values: ${ALLOWED_EMAIL_TYPES.join(', ')}`,
      });
    }

    if (!ALLOWED_EMAIL_STATUSES.includes(Status)) {
      return res.status(400).json({
        success: false,
        error: `Invalid Status. Allowed values: ${ALLOWED_EMAIL_STATUSES.join(', ')}`,
      });
    }

    const pool = await getPool();
    const request = pool.request();

    request.input('LeadId', sql.BigInt, LeadId);
    request.input('LeadEmail', sql.NVarChar(255), LeadEmail);
    request.input('Sequence', sql.Int, parseInt(Sequence, 10));
    request.input('Status', sql.NVarChar(30), Status);
    request.input('EmailType', sql.NVarChar(30), EmailType);
    request.input('EmailContent', sql.NVarChar(1000), EmailContent || null);

    const query = `
      INSERT INTO LeadsEmail (
        LeadId, LeadEmail, Sequence, Status, EmailType, EmailContent
      )
      OUTPUT INSERTED.*
      VALUES (
        @LeadId, @LeadEmail, @Sequence, @Status, @EmailType, @EmailContent
      );
    `;

    const result = await request.query(query);

    return res.status(201).json({
      success: true,
      message: 'Email log created successfully',
      data: result.recordset[0],
    });
  } catch (error) {
    console.error('Error creating email log:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Update email status (e.g. Sent, Opened, Failed, RetryCount, ErrorMessage)
 * PATCH /api/leads-email/:id/status
 */
const updateEmailStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { Status, RetryCount, ErrorMessage } = req.body;

    if (Status && !ALLOWED_EMAIL_STATUSES.includes(Status)) {
      return res.status(400).json({
        success: false,
        error: `Invalid Status. Allowed values: ${ALLOWED_EMAIL_STATUSES.join(', ')}`,
      });
    }

    const pool = await getPool();
    const request = pool.request();

    request.input('EmailId', sql.BigInt, id);
    request.input('Status', sql.NVarChar(30), Status || null);
    request.input('RetryCount', sql.Int, RetryCount !== undefined ? parseInt(RetryCount, 10) : null);
    request.input('ErrorMessage', sql.NVarChar(1000), ErrorMessage || null);

    const query = `
      UPDATE LeadsEmail
      SET 
        Status = ISNULL(@Status, Status),
        RetryCount = ISNULL(@RetryCount, RetryCount),
        ErrorMessage = ISNULL(@ErrorMessage, ErrorMessage)
      OUTPUT INSERTED.*
      WHERE EmailId = @EmailId;
    `;

    const result = await request.query(query);

    if (result.recordset.length === 0) {
      return res.status(404).json({ success: false, error: 'Email record not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Email status updated successfully',
      data: result.recordset[0],
    });
  } catch (error) {
    console.error('Error updating email status:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Get pending emails to process (useful for automated sequence dispatcher)
 * GET /api/leads-email/pending?limit=10
 */
const getPendingEmails = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const pool = await getPool();
    const request = pool.request();

    request.input('limit', sql.Int, parseInt(limit, 10));

    const query = `
      SELECT TOP (@limit) e.*, l.FirstName, l.LastName, l.CompanyName, l.ProcessingStatus
      FROM LeadsEmail e
      INNER JOIN Leads l ON e.LeadId = l.LeadId
      WHERE e.Status = 'Pending'
      ORDER BY e.CreatedAt ASC;
    `;

    const result = await request.query(query);

    return res.status(200).json({
      success: true,
      data: result.recordset,
    });
  } catch (error) {
    console.error('Error fetching pending emails:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  getEmailsByLeadId,
  getEmailById,
  createEmailLog,
  updateEmailStatus,
  getPendingEmails,
};
