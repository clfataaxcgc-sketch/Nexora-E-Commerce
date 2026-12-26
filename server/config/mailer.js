import nodemailer from 'nodemailer';

// With placeholder SMTP_* values (see .env.example) sendEmail() below
// will throw — that's expected until real credentials are added.
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export default transporter;
