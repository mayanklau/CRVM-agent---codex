const cron = require("node-cron");
const { Op } = require("sequelize");
const User = require("../module/models/user");
const constant = require("../config/constant");
const {createTransporter} = require("../core/transporter")


exports.sendTicketCreatedEmail = async (userEmail, ticketId) => {
  try {
    let transporter = await createTransporter();
    const info = await transporter.sendMail({
      from: constant.transporterDetails.username,
      to: userEmail,
      subject: "Ticket Request Created Successfully",
      html: `
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; color: #333; }
              .container { background-color: #f9f9f9; padding: 20px; border-radius: 5px; }
              .header { font-size: 18px; font-weight: bold; color: #5cb85c; }
              .content { margin-top: 10px; font-size: 14px; }
              .footer { margin-top: 20px; font-size: 12px; color: #777; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">Ticket Created Successfully</div>
              <div class="content">
                <p>Your ticket request has been successfully created.</p>
                <p><strong>Ticket ID:</strong> ${ticketId}</p>
                <p>Our support team will reach out to you if needed. Please keep the Ticket ID for your reference.</p>
              </div>
              <div class="footer">
                <p>Thank you,<br/>Support Team</p>
              </div>
            </div>
          </body>
        </html>
      `,
    });

    console.log(`Ticket creation email sent to ${userEmail}`);
    return true; 
  } catch (error) {
    console.error("Error sending ticket creation email:", error);
    return false; 
  }
};



exports.sendTicketApprovedEmail = async (requesterEmailId, Id) => {
    try {
      let transporter = await createTransporter();
      const info = await transporter.sendMail({
        from: constant.transporterDetails.username,
        to: requesterEmailId,
        subject: "Ticket Request Created Successfully",
        html: `
          <html>
            <head>
              <style>
                body { font-family: Arial, sans-serif; color: #333; }
                .container { background-color: #f9f9f9; padding: 20px; border-radius: 5px; }
                .header { font-size: 18px; font-weight: bold; color: #5cb85c; }
                .content { margin-top: 10px; font-size: 14px; }
                .footer { margin-top: 20px; font-size: 12px; color: #777; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">Ticket Has Been Approved</div>
                <div class="content">
                  <p>Your ticket request with <strong>Ticket ID: ${Id}</strong> has been approved by Admin.</p>
                  <p>Our technicians will now work on resolving the ticket's issue.</p>
                </div>
                <div class="footer">
                  <p>Thank you,<br/>Support Team</p>
                </div>
              </div>
            </body>
          </html>
        `,
      });
  
      console.log(`Ticket creation email sent to ${requesterEmailId}`);
      return true; 
    } catch (error) {
      console.error("Error sending ticket creation email:", error);
      return false; 
    }
  };

  exports.sendTicketAssignedToTechnicianEmail = async (technicianEmail, ticketId) => {
    try {
      let transporter = await createTransporter();
      const info = await transporter.sendMail({
        from: constant.transporterDetails.username,
        to: technicianEmail,
        subject: "New Ticket Assigned - Immediate Action Required",
        html: `
          <html>
            <head>
              <style>
                body { font-family: Arial, sans-serif; color: #333; }
                .container { background-color: #f1f8e9; padding: 20px; border-radius: 5px; }
                .header { font-size: 18px; font-weight: bold; color: #4caf50; }
                .content { margin-top: 10px; font-size: 14px; }
                .footer { margin-top: 20px; font-size: 12px; color: #777; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">New Ticket Assigned</div>
                <div class="content">
                  <p>You have been assigned a new ticket.</p>
                  <p><strong>Ticket ID:</strong> ${ticketId}</p>
                  <p>Please start working on it immediately and update the status accordingly.</p>
                </div>
                <div class="footer">
                  <p>Thank you,<br/>Support Team</p>
                </div>
              </div>
            </body>
          </html>
        `,
      });
  
      console.log(`Ticket assignment email sent to technician ${technicianEmail}`);
      return true;
    } catch (error) {
      console.error("Error sending ticket assignment email:", error);
      return false;
    }
  };
  
  

  exports.sendTicketRejectedEmail = async (userEmail, ticketId) => {
    try {
      let transporter = await createTransporter();
      const info = await transporter.sendMail({
        from: constant.transporterDetails.username,
        to: userEmail,
        subject: "Ticket Request Rejected",
        html: `
          <html>
            <head>
              <style>
                body { font-family: Arial, sans-serif; color: #333; }
                .container { background-color: #fff3f3; padding: 20px; border-radius: 5px; }
                .header { font-size: 18px; font-weight: bold; color: #d9534f; }
                .content { margin-top: 10px; font-size: 14px; }
                .footer { margin-top: 20px; font-size: 12px; color: #777; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">Ticket Has Been Rejected</div>
                <div class="content">
                  <p>We regret to inform you that your ticket request with <strong>Ticket ID: ${ticketId}</strong> has been rejected by the Admin.</p>
                  <p>If you believe this was a mistake or need further assistance, please contact the support team.</p>
                </div>
                <div class="footer">
                  <p>Thank you,<br/>Support Team</p>
                </div>
              </div>
            </body>
          </html>
        `,
      });
  
      console.log(`Ticket rejection email sent to ${userEmail}`);
      return true;
    } catch (error) {
      console.error("Error sending ticket rejection email:", error);
      return false;
    }
  };
  