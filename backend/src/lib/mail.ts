import nodemailer from 'nodemailer';
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});


export async function sendOtpEmail(to: string, otp: string): Promise<void> {
    await transporter.sendMail({
        from: 'Rupayan Sen <rupayansen23@gmail.com>', // Replace with your verified domain
        to,
        subject: 'Your 6-digit Verification Code',
        html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2>Verify Your Email</h2>
        <p>Use the following 6-digit code to complete your verification. This code expires in 10 minutes:</p>
        <h1 style="letter-spacing: 5px; color: #1a73e8;">${otp}</h1>
        <p>If you did not request this code, you can safely ignore this email.</p>
      </div>
    `,
    });
}