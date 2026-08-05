const { getPool, sql } = require('../config/db');

// Allowed status values per schema check constraint
const ALLOWED_STATUSES = [
  'New',
  'IntroSent',
  'Followup1Sent',
  'Followup2Sent',
  'Replied',
  'Unsubscribed',
  'Failed',
];

/**
 * Get all leads with optional filtering and pagination
 * GET /api/leads?status=New&page=1&limit=50
 */
const getAllLeads = async (req, res) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const offset = (pageNum - 1) * limitNum;

    const pool = await getPool();
    const request = pool.request();

    let countQuery = 'SELECT COUNT(*) AS total FROM Leads';
    let query = 'SELECT * FROM Leads';

    if (status) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
          error: `Invalid status parameter. Allowed values: ${ALLOWED_STATUSES.join(', ')}`,
        });
      }
      countQuery += ' WHERE ProcessingStatus = @status';
      query += ' WHERE ProcessingStatus = @status';
      request.input('status', sql.NVarChar(30), status);
    }

    query += ' ORDER BY CreatedAt DESC OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY';
    request.input('offset', sql.Int, offset);
    request.input('limit', sql.Int, limitNum);

    const countResult = await request.query(countQuery);
    const total = countResult.recordset[0].total;

    const result = await request.query(query);

    return res.status(200).json({
      success: true,
      data: result.recordset,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('Error fetching leads:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Get single lead by ID with email history
 * GET /api/leads/:id
 */
const getLeadById = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await getPool();

    const leadRequest = pool.request();
    leadRequest.input('LeadId', sql.BigInt, id);

    const leadResult = await leadRequest.query('SELECT * FROM Leads WHERE LeadId = @LeadId');

    if (leadResult.recordset.length === 0) {
      return res.status(404).json({ success: false, error: 'Lead not found' });
    }

    const lead = leadResult.recordset[0];

    // Fetch related email logs
    const emailRequest = pool.request();
    emailRequest.input('LeadId', sql.BigInt, id);
    const emailsResult = await emailRequest.query(
      'SELECT * FROM LeadsEmail WHERE LeadId = @LeadId ORDER BY Sequence ASC'
    );

    lead.emails = emailsResult.recordset;

    return res.status(200).json({ success: true, data: lead });
  } catch (error) {
    console.error('Error fetching lead details:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Create a new lead
 * POST /api/leads
 */
const createLead = async (req, res) => {
  try {
    const {
      Title,
      Email,
      FirstName,
      LastName,
      CompanyName,
      Department,
      CompanyPhone,
      Employees,
      Industry,
      Website,
      PersonLinkedIn,
      CompanyLinkedIn,
      Facebook,
      Twitter,
      City,
      State,
      Country,
      CompanyAddress,
      CorporatePhone,
      ProcessingStatus = 'New',
    } = req.body;

    if (!Title || !Email) {
      return res.status(400).json({
        success: false,
        error: 'Title and Email are required fields.',
      });
    }

    if (!ALLOWED_STATUSES.includes(ProcessingStatus)) {
      return res.status(400).json({
        success: false,
        error: `Invalid ProcessingStatus. Allowed values: ${ALLOWED_STATUSES.join(', ')}`,
      });
    }

    const pool = await getPool();
    const request = pool.request();

    request.input('Title', sql.NVarChar(255), Title);
    request.input('Email', sql.NVarChar(255), Email);
    request.input('FirstName', sql.NVarChar(100), FirstName || null);
    request.input('LastName', sql.NVarChar(100), LastName || null);
    request.input('CompanyName', sql.NVarChar(255), CompanyName || null);
    request.input('Department', sql.NVarChar(150), Department || null);
    request.input('CompanyPhone', sql.NVarChar(50), CompanyPhone || null);
    request.input('Employees', sql.Int, Employees !== undefined ? parseInt(Employees, 10) : null);
    request.input('Industry', sql.NVarChar(150), Industry || null);
    request.input('Website', sql.NVarChar(500), Website || null);
    request.input('PersonLinkedIn', sql.NVarChar(500), PersonLinkedIn || null);
    request.input('CompanyLinkedIn', sql.NVarChar(500), CompanyLinkedIn || null);
    request.input('Facebook', sql.NVarChar(500), Facebook || null);
    request.input('Twitter', sql.NVarChar(500), Twitter || null);
    request.input('City', sql.NVarChar(100), City || null);
    request.input('State', sql.NVarChar(100), State || null);
    request.input('Country', sql.NVarChar(100), Country || null);
    request.input('CompanyAddress', sql.NVarChar(500), CompanyAddress || null);
    request.input('CorporatePhone', sql.NVarChar(50), CorporatePhone || null);
    request.input('ProcessingStatus', sql.NVarChar(30), ProcessingStatus);

    const query = `
      INSERT INTO Leads (
        Title, Email, FirstName, LastName, CompanyName, Department, CompanyPhone,
        Employees, Industry, Website, PersonLinkedIn, CompanyLinkedIn, Facebook,
        Twitter, City, State, Country, CompanyAddress, CorporatePhone, ProcessingStatus
      )
      OUTPUT INSERTED.*
      VALUES (
        @Title, @Email, @FirstName, @LastName, @CompanyName, @Department, @CompanyPhone,
        @Employees, @Industry, @Website, @PersonLinkedIn, @CompanyLinkedIn, @Facebook,
        @Twitter, @City, @State, @Country, @CompanyAddress, @CorporatePhone, @ProcessingStatus
      );
    `;

    const result = await request.query(query);

    return res.status(201).json({
      success: true,
      message: 'Lead created successfully',
      data: result.recordset[0],
    });
  } catch (error) {
    console.error('Error creating lead:', error);
    if (error.number === 2627 || error.number === 2601) {
      return res.status(409).json({
        success: false,
        error: 'A lead with this Email already exists.',
      });
    }
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Update lead details
 * PUT /api/leads/:id
 */
const updateLead = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      Title,
      Email,
      FirstName,
      LastName,
      CompanyName,
      Department,
      CompanyPhone,
      Employees,
      Industry,
      Website,
      PersonLinkedIn,
      CompanyLinkedIn,
      Facebook,
      Twitter,
      City,
      State,
      Country,
      CompanyAddress,
      CorporatePhone,
      ProcessingStatus,
    } = req.body;

    if (ProcessingStatus && !ALLOWED_STATUSES.includes(ProcessingStatus)) {
      return res.status(400).json({
        success: false,
        error: `Invalid ProcessingStatus. Allowed values: ${ALLOWED_STATUSES.join(', ')}`,
      });
    }

    const pool = await getPool();
    const request = pool.request();

    request.input('LeadId', sql.BigInt, id);
    request.input('Title', sql.NVarChar(255), Title);
    request.input('Email', sql.NVarChar(255), Email);
    request.input('FirstName', sql.NVarChar(100), FirstName || null);
    request.input('LastName', sql.NVarChar(100), LastName || null);
    request.input('CompanyName', sql.NVarChar(255), CompanyName || null);
    request.input('Department', sql.NVarChar(150), Department || null);
    request.input('CompanyPhone', sql.NVarChar(50), CompanyPhone || null);
    request.input('Employees', sql.Int, Employees !== undefined ? parseInt(Employees, 10) : null);
    request.input('Industry', sql.NVarChar(150), Industry || null);
    request.input('Website', sql.NVarChar(500), Website || null);
    request.input('PersonLinkedIn', sql.NVarChar(500), PersonLinkedIn || null);
    request.input('CompanyLinkedIn', sql.NVarChar(500), CompanyLinkedIn || null);
    request.input('Facebook', sql.NVarChar(500), Facebook || null);
    request.input('Twitter', sql.NVarChar(500), Twitter || null);
    request.input('City', sql.NVarChar(100), City || null);
    request.input('State', sql.NVarChar(100), State || null);
    request.input('Country', sql.NVarChar(100), Country || null);
    request.input('CompanyAddress', sql.NVarChar(500), CompanyAddress || null);
    request.input('CorporatePhone', sql.NVarChar(50), CorporatePhone || null);
    request.input('ProcessingStatus', sql.NVarChar(30), ProcessingStatus);

    const query = `
      UPDATE Leads
      SET 
        Title = ISNULL(@Title, Title),
        Email = ISNULL(@Email, Email),
        FirstName = @FirstName,
        LastName = @LastName,
        CompanyName = @CompanyName,
        Department = @Department,
        CompanyPhone = @CompanyPhone,
        Employees = @Employees,
        Industry = @Industry,
        Website = @Website,
        PersonLinkedIn = @PersonLinkedIn,
        CompanyLinkedIn = @CompanyLinkedIn,
        Facebook = @Facebook,
        Twitter = @Twitter,
        City = @City,
        State = @State,
        Country = @Country,
        CompanyAddress = @CompanyAddress,
        CorporatePhone = @CorporatePhone,
        ProcessingStatus = ISNULL(@ProcessingStatus, ProcessingStatus),
        UpdatedAt = SYSUTCDATETIME()
      OUTPUT INSERTED.*
      WHERE LeadId = @LeadId;
    `;

    const result = await request.query(query);

    if (result.recordset.length === 0) {
      return res.status(404).json({ success: false, error: 'Lead not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Lead updated successfully',
      data: result.recordset[0],
    });
  } catch (error) {
    console.error('Error updating lead:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Update lead ProcessingStatus
 * PATCH /api/leads/:id/status
 */
const updateLeadStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { ProcessingStatus } = req.body;

    if (!ProcessingStatus || !ALLOWED_STATUSES.includes(ProcessingStatus)) {
      return res.status(400).json({
        success: false,
        error: `Valid ProcessingStatus required. Allowed values: ${ALLOWED_STATUSES.join(', ')}`,
      });
    }

    const pool = await getPool();
    const request = pool.request();

    request.input('LeadId', sql.BigInt, id);
    request.input('ProcessingStatus', sql.NVarChar(30), ProcessingStatus);

    const query = `
      UPDATE Leads
      SET ProcessingStatus = @ProcessingStatus, UpdatedAt = SYSUTCDATETIME()
      OUTPUT INSERTED.*
      WHERE LeadId = @LeadId;
    `;

    const result = await request.query(query);

    if (result.recordset.length === 0) {
      return res.status(404).json({ success: false, error: 'Lead not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Lead status updated successfully',
      data: result.recordset[0],
    });
  } catch (error) {
    console.error('Error updating status:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Delete a lead by ID
 * DELETE /api/leads/:id
 */
const deleteLead = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await getPool();
    const request = pool.request();

    request.input('LeadId', sql.BigInt, id);

    const result = await request.query('DELETE FROM Leads WHERE LeadId = @LeadId');

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ success: false, error: 'Lead not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Lead deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting lead:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  getAllLeads,
  getLeadById,
  createLead,
  updateLead,
  updateLeadStatus,
  deleteLead,
};
