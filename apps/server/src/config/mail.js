import nodemailer from 'nodemailer';

let transporter = null;

export const configureMail = () => {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10),
    secure: process.env.SMTP_PORT === '465',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  console.log('📧 Mail transporter configured');
};

export const getTransporter = () => {
  if (!transporter) configureMail();
  return transporter;
};

export const sendEmail = async ({ to, subject, html, text }) => {
  const mailTransporter = getTransporter();
  const mailOptions = {
    from: '"AnonDrop" <' + process.env.SMTP_USER + '>',
    to,
    subject,
    html,
    text,
  };
  return mailTransporter.sendMail(mailOptions);
};

export default transporter;
