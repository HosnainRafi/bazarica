import clientPromise from "../../../../lib/mongodb"
import jwt from "jsonwebtoken"
import { ObjectId } from "mongodb"

export async function GET(req) {
  try {
    //  Authorization header
    const authHeader = req.headers.get("authorization")

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ message: "Unauthorized" }),
        { status: 401 }
      )
    }

    const token = authHeader.split(" ")[1]

    // Token verify
    const decoded = jwt.verify(token, process.env.BACKEND_JWT_SECRET)
    // decoded = { id, role }

    //  DB থেকে user আনো
    const client = await clientPromise
    const db = client.db("Bazarica")
    const users = db.collection("users")

    const user = await users.findOne(
      { _id: new ObjectId(decoded.id) },
      { projection: { password: 0 } }
    )

    if (!user) {
      return new Response(
        JSON.stringify({ message: "User not found" }),
        { status: 404 }
      )
    }

    // Frontend কে identity দাও
    return new Response(
      JSON.stringify({
        user: {
          _id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      }),
      { status: 200 }

    )

  } catch (err) {
    return new Response(
      JSON.stringify({ message: "Invalid or expired token" }),
      { status: 401 }
    )
  }
}
