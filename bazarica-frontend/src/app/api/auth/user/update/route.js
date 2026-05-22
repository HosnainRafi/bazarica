// File: app/api/auth/user/update/route.js

import { authOptions } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { getServerSession } from "next-auth";




// ================= PATCH: Update User =======================
export async function PATCH(req) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.id) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
    });
  }

  try {
    const client = await clientPromise;
    const db = client.db("Bazarica");
    const users = db.collection("users");

    const body = await req.json();

    // ================= ROLE VALIDATION =================
    const validRoles = ["admin", "vendor", "user", "seller"];

    const role = validRoles.includes(session.user.role)
      ? session.user.role
      : "user";

    // ================= BLOCK SENSITIVE FIELDS =================
    //  email admin use korte parbe, tai ekhane nai
    const forbiddenFields = ["password"];

    for (const field of forbiddenFields) {
      if (field in body) {
        return new Response(
          JSON.stringify({ error: `Cannot update ${field}` }),
          { status: 403 }
        );
      }
    }

    //  role change only admin
    if ("role" in body && role !== "admin") {
      return new Response(
        JSON.stringify({ error: "Only admin can update role" }),
        { status: 403 }
      );
    }

    // ❗role value validation
    const allowedRoles = ["admin", "vendor", "user", "seller"];
    if (body.role && !allowedRoles.includes(body.role)) {
      return new Response(
        JSON.stringify({ error: "Invalid role value" }),
        { status: 400 }
      );
    }

    // ================= ROLE BASED ALLOWED FIELDS =================
    const allowedFieldsByRole = {
      admin: [
        "name",
        "phone",
        "email",
        "storeId",
        "location",
        "areaId",
        "status",
        "gender",
        "profile_photo",
        "division",
        "district",
        "thana",
        "area_id",
        "city_id",
        "city_name",
        "zone_id",
        "zone_name",
        "area_name",
        "role",
      ],

      seller: [
        "name",
        "phone",
        "storeId",
        "location",
        "areaId",
        "division",
        "district",
        "thana",
        "area_id",
        "city_id",
        "city_name",
        "zone_id",
        "zone_name",
        "area_name",
      ],

      user: [
        "name",
        "phone",
        "gender",
        "profile_photo",
      ],
    };

    const allowedFields = allowedFieldsByRole[role] || [];

    // ================= BUILD SAFE UPDATE =================
    const safeUpdate = {};

    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        safeUpdate[key] = body[key];
      }
    }

    if (Object.keys(safeUpdate).length === 0) {
      return new Response(JSON.stringify({ error: "Nothing to update" }), {
        status: 400,
      });
    }

    // ================= TARGET USER ID =================
    let targetUserId = session.user.id;

    if (role === "admin" && body.id) {
      if (!ObjectId.isValid(body.id)) {
        return new Response(JSON.stringify({ error: "Invalid target id" }), {
          status: 400,
        });
      }
      targetUserId = body.id;
    }

    // ================= OBJECT ID VALIDATION =================
    if (!ObjectId.isValid(targetUserId)) {
      return new Response(JSON.stringify({ error: "Invalid user id" }), {
        status: 400,
      });
    }



    // ================= GET EXISTING USER =================
    const existingUser = await users.findOne({
      _id: new ObjectId(targetUserId),
    });

    if (!existingUser) {
      return new Response(JSON.stringify({ error: "User not found" }), {
        status: 404,
      });
    }

    // ================= 🔥 LOCATION LOCK FOR SELLER =================
    const isLocationAlreadySet =
      existingUser.area_id ||
      existingUser.zone_id ||
      existingUser.city_id;

    const isTryingToUpdateLocation =
      "area_id" in safeUpdate &&
      "zone_id" in safeUpdate &&
      "city_id" in safeUpdate;

    if (role === "seller" && isLocationAlreadySet && isTryingToUpdateLocation) {
      return new Response(
        JSON.stringify({
          error: "Location already set. You cannot update it again.",
        }),
        { status: 403 }
      );
    }

    // ================= UPDATE =================
    const result = await users.updateOne(
      { _id: new ObjectId(targetUserId) },
      { $set: safeUpdate }
    );
    if (result.matchedCount === 0) {
      return new Response(JSON.stringify({ error: "User not found" }), {
        status: 404,
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
    });

  } catch (error) {
    console.error("Update error:", error.message);

    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
    });
  }
}

// ================= GET: Get Logged-in User =======================


// ================= GET: Get Logged-in User =======================



// ================= GET: Get Logged-in User =======================
export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  try {
    const client = await clientPromise;
    const db = client.db("Bazarica");
    const users = db.collection("users");

    const user = await users.findOne(
      { _id: new ObjectId(session.user.id) },
      {
        projection: {
          password: 0,
          resetToken: 0,
          resetTokenExpire: 0,
          emailVerificationTokenHash: 0,
          emailVerificationExpiresAt: 0,
        },
      } // hide secrets
    );

    if (!user) {
      return new Response(JSON.stringify({ error: "User not found" }), { status: 404 });
    }

    return new Response(JSON.stringify(user), { status: 200 });
  } catch (error) {
    console.error("Fetch error:", error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });
  }
}