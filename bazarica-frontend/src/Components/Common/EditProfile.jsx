"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import courierData from "@/data/currior-locations";
import LocationSelector from "../PathaoLocation/PathaoLocation";

export default function EditProfile() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  //console.log("session in edit profile page",session)
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    storeId: "",
    areaId: "",
    location: "",
    area_id: "",
    city_id: "",
    city_name: "",
    zone_id: "",
    zone_name: "",
    area_name: "",
    division: "",
    district: "",
    thana: "",
    gender: "",
    profile_photo: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  /* ---------- Load user data ---------- */
  useEffect(() => {
    if (session?.user) {
      setFormData({
        name: session.user.name || "",
        phone: session.user.phone || "",
        storeId: session.user.storeId || "",
        areaId: session.user.areaId || "",
        location: session.user.location || "",

        division: session.user.division || "",
        district: session.user.district || "",
        thana: session.user.thana || "",
        gender: session.user.gender || "",
        profile_photo: session.user.profile_photo || session.user.image || "",
      });
    }
  }, [session]);

  /* ---------- Input handler ---------- */
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "division") {
      setFormData((p) => ({ ...p, division: value, district: "", thana: "" }));
      return;
    }
    if (name === "district") {
      setFormData((p) => ({ ...p, district: value, thana: "" }));
      return;
    }

    setFormData((p) => ({ ...p, [name]: value }));
  };

  /* ---------- Image upload ---------- */
  const handleImageChange = (e) => {
    setImageFile(e.target.files[0]);
  };

  const uploadImageToCloudinary = async () => {
    const data = new FormData();
    data.append("file", imageFile);
    data.append(
      "upload_preset",
      process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET,
    );

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: "POST", body: data },
    );

    const result = await res.json();
    if (!result.secure_url) throw new Error();
    return result.secure_url;
  };

  /* ---------- Submit ---------- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    let uploadedUrl = formData.profile_photo;

    if (imageFile) {
      try {
        uploadedUrl = await uploadImageToCloudinary();
      } catch {
        alert("Image upload failed");
        setUploading(false);
        return;
      }
    }

    const updateData = {
      name: formData.name,
      phone: formData.phone,
      location: formData.location,
      division: formData.division,
      district: formData.district,
      thana: formData.thana,
      storeId: formData.storeId,
  
      area_id: formData.area_id,
      city_id: formData.city_id,
      city_name: formData.city_name,
      zone_id: formData.zone_id,
      zone_name: formData.zone_name,
      area_name: formData.area_name,
      gender: formData.gender,

      profile_photo: uploadedUrl,
    };

    //  Store ID: frontend-only one time
    if (
      session?.user?.role === "seller" &&
      !session.user.storeId &&
      formData.storeId
    ) {
      updateData.storeId = formData.storeId;
    }
    // if (
    //   session?.user?.role === "seller" &&
    //   !session.user.areaId &&
    //   formData.areaId
    // ) {
    //   updateData.areaId = formData.areaId;
    // }
      console.log("Data sending to API:", updateData);


    const res = await fetch("/api/auth/user/update", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updateData),
    });
    const result = await res.json();
    

    setUploading(false);

    if (res.ok) {
      await update({
        storeId: result.storeId || formData.storeId,
        areaId: result.areaId || formData.areaId,
      });
      alert( "Profile updated");
      // router.push('/sellerDashboard/profile');
    } else {
      alert(result.error,"Update failed");
    }
  };
//   useEffect(() => {
//   const loadUser = async () => {
//     try {
//       const res = await fetch("/api/auth/me");

//       console.log("Status:", res.status);

//       if (!res.ok) {
//         console.error("API failed");
//         return;
//       }

//       const user = await res.json();
//       console.log("Fetched user data:", user);

//       setFormData({
//         name: user.name || "",
//         phone: user.phone || "",
//         area_id: user.area_id || "",
//         city_id: user.city_id || "",
//         zone_id: user.zone_id || "",
//         location: user.location || "",
//       });
//     } catch (error) {
//       console.error("Fetch error:", error);
//     }
//   };

//   loadUser();
// }, []);
//  console.log(formData.city_id,"city_id")

//   const isLocationLocked = !!formData.area_id||!!formData.city_id||!!formData.zone_id;

  /* ---------- Address helpers ---------- */
  const divisions = Object.keys(courierData);
  const districts =
    formData.division && courierData[formData.division]
      ? Object.keys(courierData[formData.division].districts)
      : [];
  const thanas =
    formData.division &&
    formData.district &&
    courierData[formData.division]?.districts[formData.district]
      ? courierData[formData.division].districts[formData.district].thanas
      : [];

  if (status === "loading") return <p className="text-center">Loading...</p>;
  if (status === "unauthenticated")
    return <p className="text-center text-red-500">Please login</p>;

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white shadow rounded-xl">
      <h2 className="text-2xl font-bold mb-5">Edit Profile</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          name="name"
          value={formData.name}
          onChange={handleInputChange}
          placeholder="Full Name"
          disabled={formData.name}
          className="w-full border p-2 rounded"
        />

        <input
          name="phone"
          value={formData.phone}
          onChange={handleInputChange}
          disabled={formData.phone}
          placeholder="Phone"
          className="w-full border p-2 rounded"
        />

        {/* Store ID – vendor only, one time */}

        {session?.user?.role === "seller" && (
          <input
            type="number"
            name="storeId"
            value={formData.storeId}
            onChange={handleInputChange}
            placeholder="Store ID"
            disabled={formData.storeId}
            className="w-full border p-2 rounded disabled:bg-gray-100"
          />
        )}
        {session?.user?.role === "seller" && (
          <input
            type="number"
            name="areaId"
            value={formData.areaId}
            onChange={handleInputChange}
            placeholder="Area ID"
            disabled={formData.areaId}
            className="w-full border p-2 rounded disabled:bg-gray-100"
          />
        )}

        <input
          name="location"
          value={formData.location}
          onChange={handleInputChange}
          placeholder="Address"
          className="w-full border p-2 rounded"
        />

        {session?.user?.role === "seller" && (
          // <div className="grid grid-cols-3 gap-2">
          //   <select name="division" value={formData.division} onChange={handleInputChange}>
          //     <option value="">Division</option>
          //     {divisions.map((d) => (
          //       <option key={d}>{d}</option>
          //     ))}
          //   </select>

          //   <select
          //     name="district"
          //     value={formData.district}
          //     onChange={handleInputChange}
          //     disabled={!formData.division}
          //   >
          //     <option value="">District</option>
          //     {districts.map((d) => (
          //       <option key={d}>{d}</option>
          //     ))}
          //   </select>

          //   <select
          //     name="thana"
          //     value={formData.thana}
          //     onChange={handleInputChange}
          //     disabled={!formData.district}
          //   >
          //     <option value="">Thana</option>
          //     {thanas.map((t) => (
          //       <option key={t}>{t}</option>
          //     ))}
          //   </select>
          // </div>
        
          <LocationSelector
          // disabled={isLocationLocked}
            onLocationChange={(location) => {
              //console.log("selected location", location);
              setFormData({
                ...formData,
                area_id: location.area_id,
                city_id: location.city_id,
                city_name: location.city_name,
                zone_id: location.zone_id,
                zone_name: location.zone_name,
                area_name: location.area_name,
              });
            }}
            
          />
        )}

        <select
          name="gender"
          value={formData.gender}
          disabled={formData.gender}
          onChange={handleInputChange}
          className="w-full border p-2 rounded"
        >
          <option value="">Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>

        <input type="file" accept="image/*" onChange={handleImageChange} />

        {formData.profile_photo && (
          <Image
            src={formData.profile_photo}
            alt="Profile"
            width={96}
            height={96}
            className="rounded-full"
          />
        )}

        <button
          disabled={uploading}
          className="w-full bg-primary text-white py-2 rounded"
        >
          {uploading ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
