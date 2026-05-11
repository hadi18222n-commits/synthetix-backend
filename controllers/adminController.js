// ============================================
// SYNTHETIXSOLUTION — server/controllers/adminController.js
// Admin dashboard: view, update, delete leads
// ============================================

const Contact = require('../models/Contact');

// -----------------------------------------------
// GET /api/admin/leads
// Fetch all leads with optional filters & pagination
// -----------------------------------------------
exports.getLeads = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      service,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    // Build filter object
    const filter = {};
    if (status) filter.status = status;
    if (service) filter.service = service;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [leads, total] = await Promise.all([
      Contact.find(filter).sort(sort).skip(skip).limit(parseInt(limit)).lean(),
      Contact.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      data: leads,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    console.error('getLeads error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch leads.' });
  }
};

// -----------------------------------------------
// GET /api/admin/leads/:id
// Fetch single lead by ID
// -----------------------------------------------
exports.getLeadById = async (req, res) => {
  try {
    const lead = await Contact.findById(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found.' });
    return res.json({ success: true, data: lead });
  } catch (err) {
    console.error('getLeadById error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch lead.' });
  }
};

// -----------------------------------------------
// PATCH /api/admin/leads/:id
// Update lead status or notes
// -----------------------------------------------
exports.updateLead = async (req, res) => {
  try {
    const allowedFields = ['status', 'notes'];
    const updates = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields to update.' });
    }

    const lead = await Contact.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found.' });

    return res.json({ success: true, message: 'Lead updated.', data: lead });
  } catch (err) {
    console.error('updateLead error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update lead.' });
  }
};

// -----------------------------------------------
// DELETE /api/admin/leads/:id
// Delete a single lead
// -----------------------------------------------
exports.deleteLead = async (req, res) => {
  try {
    const lead = await Contact.findByIdAndDelete(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found.' });
    return res.json({ success: true, message: 'Lead deleted successfully.' });
  } catch (err) {
    console.error('deleteLead error:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete lead.' });
  }
};

// -----------------------------------------------
// GET /api/admin/stats
// Dashboard statistics
// -----------------------------------------------
exports.getStats = async (req, res) => {
  try {
    const [total, byStatus, byService, recent] = await Promise.all([
      Contact.countDocuments(),
      Contact.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Contact.aggregate([{ $group: { _id: '$service', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      Contact.find().sort({ createdAt: -1 }).limit(5).select('name email service status createdAt'),
    ]);

    return res.json({
      success: true,
      data: { total, byStatus, byService, recent },
    });
  } catch (err) {
    console.error('getStats error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch stats.' });
  }
};
