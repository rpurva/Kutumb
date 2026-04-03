import nodemailer from "nodemailer";

// Email transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Send email
export const sendEmail = async ({ to, subject, text }) => {
  try {
    await transporter.sendMail({ from: process.env.EMAIL_USER, to, subject, text });
    console.log(`Email sent to ${to}`);
  } catch (err) {
    console.error("Email error:", err);
  }
};

// Simulated SMS
export const sendSMS = async ({ phone, message }) => {
  console.log(`Simulated SMS to ${phone}: "${message}"`);
};

// Combined notification
export const notifyUser = async ({ user, title, description }) => {
  const message = `${title}: ${description}`;
  await sendEmail({ to: user.email, subject: `Project Kutumb - ${title}`, text: message });
  await sendSMS({ phone: user.phone, message });
};
