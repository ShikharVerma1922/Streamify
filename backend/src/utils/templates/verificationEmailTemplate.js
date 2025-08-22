export const getVerificationEmailHTML = (
  fullName,
  id,
  secretCode
) => `<p>Hello ${fullName || "user"},</p>
        <p>Please verify your email address by clicking the link below:</p>
        <p><a href="http://localhost:3000/api/v1/auth/verify-email/${id}/${secretCode}">Verify Email</a></p>
        <p>This link will expire in <strong>10 minutes</strong>.</p>
        <p>If you did not request this, please ignore this email.</p>
        <p>Thank you,<br/>The Streamify Team</p>`;

export const verificationEmailSubject = "Email verification";
