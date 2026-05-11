// ============================================
// SYNTHETIXSOLUTION — server/controllers/contactController.js
// Handles contact form submission, DB save, email notification
// ============================================

const Contact = require('../models/Contact');
const { sendAdminNotification, sendUserConfirmation } = require('../utils/mailer');

// -----------------------------------------------
// POST /api/contact
// Submit a new contact/lead form
// -----------------------------------------------
exports.submitContact = async (req, res) => {
  try {
    const { name, email, phone, service, description, meetingDate, meetingTime } = req.body;

    // --- Backend Validation ---
    const errors = {};

    if (!name || name.trim().length < 2) errors.name = 'Full name is required (min 2 chars).';
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'A valid email is required.';
    if (!phone || !/^\+?[\d\s\-()]{7,15}$/.test(phone.trim())) errors.phone = 'A valid phone number is required.';
    if (!service) errors.service = 'Please select a service.';
    if (!description || description.trim().length < 20) errors.description = 'Description must be at least 20 characters.';

    if (Object.keys(errors).length > 0) {
      return res.status(422).json({ success: false, message: 'Validation failed.', errors });
    }

    // --- Parse meeting datetime ---
    let parsedDate = null;
    if (meetingDate) {
      parsedDate = new Date(meetingDate);
      if (isNaN(parsedDate.getTime())) parsedDate = null;
    }

    // --- Save to MongoDB ---
    const contact = await Contact.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      service,
      description: description.trim(),
      meetingDate: parsedDate,
      meetingTime: meetingTime || null,
    });

    // --- Send Emails (non-blocking — don't fail the request if email fails) ---
    Promise.all([
      sendAdminNotification(contact),
      sendUserConfirmation(contact),
    ]).catch(err => console.error('Email send error:', err.message));

    return res.status(201).json({
      success: true,
      message: 'Your message has been received! We\'ll be in touch within 24 hours.',
      data: { id: contact._id, service: contact.service, createdAt: contact.createdAt },
    });

  } catch (err) {
    console.error('Contact submission error:', err);

    // Mongoose validation errors
    if (err.name === 'ValidationError') {
      const errors = {};
      Object.keys(err.errors).forEach(key => { errors[key] = err.errors[key].message; });
      return res.status(422).json({ success: false, message: 'Validation failed.', errors });
    }

    return res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
};
