// ============================================
// SYNTHETIXSOLUTION — server/routes/adminRoutes.js
// ============================================

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { adminAuth } = require('../middleware/adminAuth');

// Apply admin auth to all admin routes
router.use(adminAuth);

// GET  /api/admin/stats         — Dashboard statistics
router.get('/stats', adminController.getStats);

// GET  /api/admin/leads         — All leads (filterable/paginated)
router.get('/leads', adminController.getLeads);

// GET  /api/admin/leads/:id     — Single lead
router.get('/leads/:id', adminController.getLeadById);

// PATCH /api/admin/leads/:id    — Update status/notes
router.patch('/leads/:id', adminController.updateLead);

// DELETE /api/admin/leads/:id   — Delete lead
router.delete('/leads/:id', adminController.deleteLead);

module.exports = router;
