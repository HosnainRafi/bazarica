import crypto from "crypto";
import bcrypt from "bcrypt";
import clientPromise from "@/lib/mongodb";
import { transporter } from "@/lib/mailer";

export async function POST(req) {
  try {
    const { email } = await req.json();

    const client = await clientPromise;
    const db = client.db("Bazarica");
    const users = db.collection("users");

    const user = await users.findOne({ email });

    // security: always same response
    if (!user) {
      return Response.json({ message: "If email exists, link sent" });
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = await bcrypt.hash(rawToken, 10);

    await users.updateOne(
      { email },
      {
        $set: {
          resetToken: hashedToken,
          resetTokenExpire: Date.now() + 1000 * 60 * 15,
        },
      }
    );

    const resetLink = `${process.env.NEXTAUTH_URL}/reset-password?token=${rawToken}&email=${email}`;

    try {
      await transporter.sendMail({
        from: `"Bazarica Support" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Reset Password",
        html: `
  <div style="font-family: Inter, system-ui, sans-serif; background: #f8fafc; margin: 0; padding: 0;">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
      <tr>
        <td align="center" style="padding: 32px 16px;">
          <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width: 600px; background: #ffffff; border-radius: 24px; overflow: hidden; box-shadow: 0 24px 80px rgba(15, 23, 42, 0.14);">
            <tr>
              <td style="padding: 32px; text-align: center;">
               <h1 style="
  margin: 0 0 10px;
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -0.5px;
  color: #FF4647;
  line-height: 1.2;
">
  Bazarica
</h1>

<p style="
  margin: 0;
  font-size: 13px;
  color: #94a3b8;
  letter-spacing: 0.4px;
">
  Smart Shopping Experience
</p>
                <h2 style="margin: 0; font-size: 26px; font-weight: 700; color: #111827;">Reset your Bazarica password</h2>
                <p style="margin: 18px auto 0; max-width: 460px; color: #475569; font-size: 15px; line-height: 1.7;">
                  We received a request to reset your password. Click the button below to set a new secure password for your Bazarica account.
                </p>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 0 32px 32px;">
                <a href="${resetLink}" style="display: inline-flex; align-items: center; justify-content: center; background: #FF4647; color: #ffffff; text-decoration: none; border-radius: 999px; padding: 14px 28px; font-size: 15px; font-weight: 600; box-shadow: 0 14px 30px rgba(255, 70, 71, 0.18);">
                  Reset Password
                </a>
              </td>
            </tr>
            <tr>
              <td style="padding: 0 32px 28px; color: #475569; font-size: 15px; line-height: 1.8;">
                <p style="margin: 0 0 14px;">If the button does not work, copy and paste the link below into your browser:</p>
                <p style="margin: 0; word-break: break-all; color: #0f172a;">${resetLink}</p>
                <p style="margin: 24px 0 0;">This link expires in 15 minutes for your security.</p>
                <p style="margin: 12px 0 0;">If you didn't request this, you can safely ignore this message.</p>
              </td>
            </tr>
            <tr>
              <td style="padding: 0 32px 32px; border-top: 1px solid #e2e8f0; color: #94a3b8; font-size: 13px;">
                <p style="margin: 0;">Thanks,<br/>The Bazarica Team</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </div>
`
      });

      console.log("MAIL SENT SUCCESS");

    } catch (err) {
      console.log("MAIL ERROR:", err);
    }

    return Response.json({ message: "If email exists, link sent" });

  } catch (err) {
    console.log(err);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}