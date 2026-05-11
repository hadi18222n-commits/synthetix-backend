// ============================================
// SYNTHETIXSOLUTION — server/middleware/adminAuth.js
// Simple API key authentication for admin routes
// ============================================

exports.adminAuth = (req, res, next) => {
  const apiKey = req.headers['x-admin-key'] || req.query.adminKey;
  const validKey = process.env.ADMIN_API_KEY;

  if (!validKey) {
    console.error('ADMIN_API_KEY not set in .env!');
    return res.status(500).json({ success: false, message: 'Server misconfiguration.' });
  }

  if (!apiKey || apiKey !== validKey) {
    return res.status(401).json({ success: false, message: 'Unauthorized. Invalid admin key.' });
  }

  next();
};
