require("dotenv").config();
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    type: "OAuth2",
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error("Error connecting to email server:", error);
  } else {
    console.log("Email server is ready to send messages");
  }
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Backend-Ledger" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log("Message sent: %s", info.messageId);
    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

async function sendRegisterationEmail(userEmail, name) {
  const subject = "Welcome to Backend Ledger!";
  const text = `Hello ${name},/n/n Thank you for registering at Backend Ledger, We are pleased to have you on-board.`;
  const html = `<p>Hello ${name},</p><p>Thank you for registering at Backend Ledger`;
  await sendEmail(userEmail, subject, text, html);
}

async function sendTransactionEmail(userEmail, name, amount, toAccount) {
  const subject = "Transaction Successfull!";
  const text = `Hello ${name}, /n/n Your transaction is completed.`;
  const html = `<p>Hello ${name}, </p><p> Your transaction of $${amount} to account ${toAccount} is completed Successfully.`;

  await sendEmail(userEmail, subject, text, html);
}

async function sendTransactionFailureEmail(userEmail, name, amount, toAccount) {
  const subject = "Transaction Failed ";

  const text = `Hello ${name},\n\nYour transaction of ₹${amount} to account ${toAccount} has failed.\n\nPlease try again.`;

  const html = `
    <div style="font-family: Arial, sans-serif;">
      <h2 style="color: red;">Transaction Failed </h2>
      
      <p>Hello ${name},</p>
      
      <p>Your transaction of <strong>₹${amount}</strong> to account 
      <strong>${toAccount}</strong> has failed.</p>
      
      <p>Please try again or contact support if the issue persists.</p>
      
      <br/>
      <p>Regards,<br/>Your Finance App</p>
    </div>
  `;

  await sendEmail({
    to: userEmail,
    subject,
    text,
    html,
  });
}

module.exports = {
  sendRegisterationEmail,
  sendTransactionEmail,
  sendTransactionFailureEmail,
};
