// ============================================
// SYNTHETIXSOLUTION — server/utils/mailer.js
// Nodemailer email utility
// ============================================

const nodemailer = require('nodemailer');

// Create reusable transporter
const createTransporter = () => nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // Use App Password for Gmail
  },
});

// -----------------------------------------------
// Send notification to admin when form is submitted
// -----------------------------------------------
exports.sendAdminNotification = async (contact) => {
  const transporter = createTransporter();

  const meetingInfo = contact.meetingDate
    ? `<p><strong>📅 Meeting:</strong> ${new Date(contact.meetingDate).toDateString()} at ${contact.meetingTime || 'TBD'}</p>`
    : '<p><em>No meeting scheduled</em></p>';

  const mailOptions = {
    from: `"SynthetixSolution System" <${process.env.EMAIL_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: `🔔 New Lead: ${contact.service} — ${contact.name}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 32px; border-radius: 12px;">
        <div style="background: linear-gradient(135deg, #4f8fff, #a855f7); padding: 24px; border-radius: 8px; margin-bottom: 24px;">
          <h1 style="color: #fff; margin: 0; font-size: 22px;">New Lead Received 🚀</h1>
          <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0;">SynthetixSolution Contact Form</p>
        </div>

        <div style="background: #fff; padding: 24px; border-radius: 8px; margin-bottom: 16px; border: 1px solid #e5e7eb;">
          <h2 style="color: #111; font-size: 16px; margin-bottom: 16px; border-bottom: 1px solid #e5e7eb; padding-bottom: 12px;">Client Details</h2>
          <p><strong>👤 Name:</strong> ${contact.name}</p>
          <p><strong>📧 Email:</strong> <a href="mailto:${contact.email}">${contact.email}</a></p>
          <p><strong>📞 Phone:</strong> ${contact.phone}</p>
          <p><strong>🛠 Service:</strong> ${contact.service}</p>
        </div>

        <div style="background: #fff; padding: 24px; border-radius: 8px; margin-bottom: 16px; border: 1px solid #e5e7eb;">
          <h2 style="color: #111; font-size: 16px; margin-bottom: 12px;">Project Description</h2>
          <p style="color: #4b5563; line-height: 1.7;">${contact.description}</p>
        </div>

        <div style="background: #eff6ff; padding: 24px; border-radius: 8px; border: 1px solid #bfdbfe;">
          <h2 style="color: #1e40af; font-size: 16px; margin-bottom: 12px;">📅 Meeting Request</h2>
          ${meetingInfo}
        </div>

        <p style="color: #9ca3af; font-size: 12px; text-align: center; margin-top: 24px;">
          Lead ID: ${contact._id} | Submitted: ${new Date(contact.createdAt).toLocaleString('en-PK')}
        </p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};

// -----------------------------------------------
// Send confirmation email to the user
// -----------------------------------------------
exports.sendUserConfirmation = async (contact) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"SynthetixSolution" <${process.env.EMAIL_USER}>`,
    to: contact.email,
    subject: `✅ We received your inquiry — SynthetixSolution`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #060b18; padding: 32px; border-radius: 12px; color: #f0f4ff;">
        <div style="background: linear-gradient(135deg, #4f8fff, #a855f7); padding: 28px; border-radius: 10px; text-align: center; margin-bottom: 28px;">
          <h1 style="color: #fff; margin: 0; font-size: 26px; font-weight: 800;">SynthetixSolution</h1>
          <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">AI-Powered Digital Agency</p>
        </div>

        <h2 style="color: #f0f4ff; font-size: 20px;">Hi ${contact.name}, we got your message! 👋</h2>
        <p style="color: rgba(240,244,255,0.7); line-height: 1.7;">
          Thank you for reaching out to SynthetixSolution. We've received your inquiry about <strong style="color: #4f8fff;">${contact.service}</strong> and our team is already reviewing it.
        </p>

        <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; padding: 20px; margin: 24px 0;">
          <h3 style="color: #f0f4ff; font-size: 15px; margin-bottom: 12px;">What happens next?</h3>
          <div style="display: flex; align-items: flex-start; gap: 12px; margin-bottom: 12px;">
            <span style="color: #4f8fff; font-size: 18px; flex-shrink: 0;">1️⃣</span>
            <p style="color: rgba(240,244,255,0.7); margin: 0; line-height: 1.6;">Our team reviews your requirements (within 2 hours)</p>
          </div>
          <div style="display: flex; align-items: flex-start; gap: 12px; margin-bottom: 12px;">
            <span style="color: #4f8fff; font-size: 18px; flex-shrink: 0;">2️⃣</span>
            <p style="color: rgba(240,244,255,0.7); margin: 0; line-height: 1.6;">A specialist calls you to discuss details (within 24 hours)</p>
          </div>
          <div style="display: flex; align-items: flex-start; gap: 12px;">
            <span style="color: #a855f7; font-size: 18px; flex-shrink: 0;">3️⃣</span>
            <p style="color: rgba(240,244,255,0.7); margin: 0; line-height: 1.6;">We send you a custom proposal with pricing and timeline</p>
          </div>
        </div>

        <p style="color: rgba(240,244,255,0.7); line-height: 1.7;">
          In the meantime, feel free to reach us at <a href="mailto:hello@synthetixsolution.com" style="color: #4f8fff;">hello@synthetixsolution.com</a> or WhatsApp us at <strong>+92 300 1234567</strong>.
        </p>

        <div style="text-align: center; margin-top: 32px;">
          <a href="https://synthetixsolution.com" style="display: inline-block; background: linear-gradient(135deg, #4f8fff, #a855f7); color: #fff; text-decoration: none; padding: 14px 32px; border-radius: 50px; font-weight: 600; font-size: 15px;">
            Visit Our Website →
          </a>
        </div>

        <p style="color: rgba(240,244,255,0.3); font-size: 12px; text-align: center; margin-top: 32px; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 20px;">
          © 2024 SynthetixSolution · Karachi, Pakistan · <a href="#" style="color: rgba(240,244,255,0.4);">Unsubscribe</a>
        </p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};
