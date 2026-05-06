import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: NextRequest) {
  try {
    const { candidateName, candidateEmail, type } = await req.json();

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const isApprove = type === "approve";
    
    const mailOptions = {
      from: `"HR AI Screening Team" <${process.env.EMAIL_USER}>`,
      to: candidateEmail,
      subject: isApprove 
        ? "Congratulations! Your application has been approved" 
        : "Invitation to Interview: AI Screening Process",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; rounded: 12px;">
          <h2 style="color: #2563eb;">Hello ${candidateName},</h2>
          <p style="font-size: 16px; color: #475569; line-height: 1.6;">
            ${isApprove 
              ? "We are thrilled to inform you that after analyzing your resume with our AI screening agent, you have been <strong>Approved</strong> to move forward in our recruitment process." 
              : "We were very impressed with your background and would like to <strong>invite you for an interview</strong> to discuss your experience further."}
          </p>
          <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; font-weight: bold; color: #1e293b;">Next Steps:</p>
            <p style="margin: 5px 0 0 0; color: #64748b;">
              ${isApprove 
                ? "Our hiring manager will reach out to you shortly to discuss the specific role and team matching." 
                : "Please let us know your availability for a 30-minute introductory call sometime this week."}
            </p>
          </div>
          <p style="font-size: 14px; color: #94a3b8;">Best regards,<br>The Recruitment Team</p>
        </div>
      `,
    };

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log("Email credentials missing, logging to console instead:");
      console.log(`To: ${candidateEmail}\nSubject: ${mailOptions.subject}\nBody: ${mailOptions.html}`);
      return NextResponse.json({ success: true, message: "Simulated email (add credentials to .env to send real ones)" });
    }

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true, message: `Real email sent to ${candidateName}` });
  } catch (error: any) {
    console.error("Email error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
