const nodemailer = require("nodemailer");
const loggerObj = require("../core/logger");
const constant = require("../config/constant");

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
        user: constant.transporterauth.user,
        pass: constant.transporterauth.pass,
    },
});

exports.sendUserApproveEmail = async (toEmail, password) => {
    try{
        const mailOptions = {
        from: `"SAI-LIFE" <${process.env.MAIL_USER}>`,
        to: toEmail,
        subject: "Your account has been approved",
        text: `Welcome to CRVM,\nCongratulations! Your account has been approved, please login to reset your password.`,
    };
    await transporter.sendMail(mailOptions);
    }  catch (error) {
        loggerObj.writeLogError(
          'sendUserApproveEmail',
          error.message,
          error.statusCode || 500,  
          error.stack || 'No stack trace available' 
        );
        throw new Error("Failed to send email");
      }
};

  