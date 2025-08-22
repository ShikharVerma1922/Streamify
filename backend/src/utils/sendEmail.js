import nodemailer from "nodemailer";

const sendEmail = async (email, subject, mailContent) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    const mailOptions = {
      from: `"Streamify" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: subject,
      html: mailContent,
    };

    await transporter.sendMail(mailOptions);
    console.log("Message sent");
  } catch (error) {
    console.error("Failed to send email:", error);
    throw error;
  }
};

export { sendEmail };
