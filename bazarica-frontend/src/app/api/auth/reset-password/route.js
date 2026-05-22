import bcrypt from "bcrypt";
import clientPromise from "@/lib/mongodb";

export async function POST(req) {
  try {
    const { email, token, newPassword } = await req.json();

    const client = await clientPromise;
    const db = client.db("Bazarica");
    const users = db.collection("users");

    const user = await users.findOne({ email });

    if (!user || !user.resetToken) {
      return Response.json({ message: "Invalid request" }, { status: 400 });
    }

    if (user.resetTokenExpire < Date.now()) {
      return Response.json({ message: "Token expired" }, { status: 400 });
    }

    const isMatch = await bcrypt.compare(token, user.resetToken);
    if (!isMatch) {
      return Response.json({ message: "Invalid token" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await users.updateOne(
      { email },
      {
        $set: { password: hashedPassword },
        $unset: {
          resetToken: "",
          resetTokenExpire: "",
        },
      }
    );

    return Response.json({ message: "Password updated" });

  } catch (err) {
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}