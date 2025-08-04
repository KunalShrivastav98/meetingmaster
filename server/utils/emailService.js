const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  if (process.env.SENDGRID_API_KEY) {
    // SendGrid configuration (recommended)
    return nodemailer.createTransporter({
      service: 'SendGrid',
      auth: {
        user: 'apikey',
        pass: process.env.SENDGRID_API_KEY
      }
    });
  } else {
    // Gmail SMTP configuration (fallback)
    return nodemailer.createTransporter({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }
};

const sendEmail = async (to, subject, html, options = {}) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: Array.isArray(to) ? to.join(', ') : to,
      subject: subject,
      html: html,
      ...(options.attachments && { attachments: options.attachments })
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result.messageId);
    return result;
  } catch (error) {
    console.error('Email send error:', error);
    throw error;
  }
};

const sendPasswordResetEmail = async (email, resetToken) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #3b82f6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9f9f9; }
        .button { 
          display: inline-block; 
          padding: 12px 24px; 
          background: #3b82f6; 
          color: white; 
          text-decoration: none; 
          border-radius: 5px; 
          margin: 20px 0;
        }
        .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>MeetingMaster</h1>
        </div>
        <div class="content">
          <h2>Password Reset Request</h2>
          <p>You requested a password reset for your MeetingMaster account.</p>
          <p>Click the button below to reset your password:</p>
          <a href="${resetUrl}" class="button">Reset Password</a>
          <p>If you didn't request this, you can safely ignore this email.</p>
          <p>This link will expire in 10 minutes.</p>
        </div>
        <div class="footer">
          <p>© 2024 MeetingMaster. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail(email, 'Password Reset - MeetingMaster', html);
};

const sendWelcomeEmail = async (email, name) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #3b82f6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9f9f9; }
        .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to MeetingMaster!</h1>
        </div>
        <div class="content">
          <h2>Hello ${name || 'there'}!</h2>
          <p>Welcome to MeetingMaster - your AI-powered meeting minutes management platform.</p>
          <p>You can now:</p>
          <ul>
            <li>Create and manage projects</li>
            <li>Upload meeting recordings</li>
            <li>Get AI-generated meeting minutes</li>
            <li>Organize your meetings efficiently</li>
          </ul>
          <p>Get started by logging in and creating your first project!</p>
        </div>
        <div class="footer">
          <p>© 2024 MeetingMaster. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail(email, 'Welcome to MeetingMaster!', html);
};

// Send MOM to project stakeholders
const sendMOMEmail = async (projectData, meetingData, momContent, attachments = []) => {
  try {
    // Prepare recipient list
    const recipients = [];
    
    // Add client email
    if (projectData.clientEmail) {
      recipients.push(projectData.clientEmail);
    }
    
    // Add team member emails
    if (projectData.teamMembers && projectData.teamMembers.length > 0) {
      projectData.teamMembers.forEach(member => {
        if (member.email) {
          recipients.push(member.email);
        }
      });
    }

    if (recipients.length === 0) {
      throw new Error('No recipients found for this project');
    }

    const subject = `Meeting Minutes - ${meetingData.title} | ${projectData.name}`;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
          .container { max-width: 800px; margin: 0 auto; background: white; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px 20px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; font-weight: 300; }
          .header p { margin: 10px 0 0 0; opacity: 0.9; }
          .content { padding: 40px 30px; }
          .project-info { background: #f8fafc; border-left: 4px solid #3b82f6; padding: 20px; margin: 20px 0; border-radius: 0 8px 8px 0; }
          .mom-content { background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 30px; margin: 20px 0; }
          .footer { background: #1a202c; color: white; padding: 30px; text-align: center; }
          .footer p { margin: 0; opacity: 0.8; }
          .attachments { background: #fff7ed; border: 1px solid #fed7aa; border-radius: 8px; padding: 20px; margin: 20px 0; }
          .attachment-item { background: white; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px; margin: 5px 0; display: inline-block; }
          h2 { color: #2d3748; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; }
          .highlight { background: #fef3c7; padding: 2px 6px; border-radius: 4px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📋 Meeting Minutes</h1>
            <p>Professional Minutes of Meeting Report</p>
          </div>
          
          <div class="content">
            <div class="project-info">
              <h2>📁 Project Information</h2>
              <p><strong>Project:</strong> ${projectData.name}</p>
              <p><strong>Client:</strong> ${projectData.clientName}</p>
              <p><strong>Meeting:</strong> ${meetingData.title}</p>
              <p><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</p>
            </div>

            <div class="mom-content">
              <h2>📝 Minutes of Meeting</h2>
              ${momContent.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}
            </div>

            ${attachments.length > 0 ? `
            <div class="attachments">
              <h2>📎 Meeting Attachments</h2>
              <p>The following documents were discussed during the meeting:</p>
              ${attachments.map(att => `
                <div class="attachment-item">
                  📄 ${att.fileName}
                </div>
              `).join('')}
            </div>
            ` : ''}

            <div style="background: #f0f9ff; border: 1px solid #0ea5e9; border-radius: 8px; padding: 20px; margin: 20px 0;">
              <h3 style="color: #0369a1; margin-top: 0;">💡 Next Steps</h3>
              <p>This MOM has been automatically generated using AI and distributed to all project stakeholders.</p>
              <p>Please review the action items and reach out if you have any questions or corrections.</p>
            </div>
          </div>

          <div class="footer">
            <p>🤖 Generated by MeetingMaster AI | Professional Meeting Management Platform</p>
            <p style="font-size: 12px; margin-top: 10px;">This is an automated email. Please do not reply to this address.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Send email to all recipients
    await sendEmail(recipients, subject, html, { 
      noReply: true,
      attachments: attachments.map(att => ({
        filename: att.fileName,
        path: att.path
      }))
    });

    console.log(`MOM email sent successfully to ${recipients.length} recipients:`, recipients);
    return { success: true, recipients };

  } catch (error) {
    console.error('Error sending MOM email:', error);
    throw error;
  }
};

module.exports = {
  sendEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
  sendMOMEmail
};
