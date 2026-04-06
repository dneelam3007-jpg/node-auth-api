const nodemailer = require('nodemailer');

const sendEmail = async (option) => {
  //create a transporter
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });

  const emailoptions = {
    from: `Cineflex Support <${process.env.EMAIL_USER}>`,
    to: option.email,
    subject: option.subject,
    text: option.message
  };

  //  ADD TRY-CATCH HERE
  try {
    await transporter.sendMail(emailoptions);
  } catch (err) {
    console.log("REAL EMAIL ERROR", err); // THIS LINE IS IMPORTANT
    throw err; // rethrow so your controller catch works
  }
};

module.exports = sendEmail;