"use client";
import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";

export default function SevenTELocation({ onLocationSelect }) {
  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [areas, setAreas] = useState([]);

  const [selectedDiv, setSelectedDiv] = useState("");
  const [selectedDis, setSelectedDis] = useState("");

  // ১. পেজ লোড হলে বিভাগ (Division) নিয়ে আসা
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_CURIOR_URL}/api/merchant/get_division`)
      .then((res) => res.json())
      .then((data) => setDivisions(data))
      .catch((err) => console.error("Division Error:", err));
  }, []);

   console.log(divisions)

  // ২. বিভাগ পরিবর্তন হলে জেলা (District) নিয়ে আসা
  const handleDivisionChange = (e) => {
    const divId = e.target.value;
    setSelectedDiv(divId);
    setSelectedDis(""); // জেলা রিসেট
    setDistricts([]);   // লিস্ট ক্লিয়ার
    setAreas([]);       // এরিয়া ক্লিয়ার

    if (divId) {
      // এপিআই কল: এখানে ID পাস করতে হবে
      fetch(`${process.env.NEXT_PUBLIC_CURIOR_URL}/api/merant/get_district/${divId}`)
        .then((res) => res.json())
        .then((data) => setDistricts(data))
        .catch((err) => console.error("District Error:", err));
    }
  };

  // ৩. জেলা পরিবর্তন হলে এরিয়া (Area) নিয়ে আসা
  const handleDistrictChange = (e) => {
    const disId = e.target.value;
    setSelectedDis(disId);
    setAreas([]);

    if (disId) {
      fetch(`${process.env.NEXT_PUBLIC_CURIOR_URL}/api/merchant/get_area/${disId}`)
        .then((res) => res.json())
        .then((data) => setAreas(data))
        .catch((err) => console.error("Area Error:", err));
    }
  };

  return (
    <div className="grid md:grid-cols-3 gap-4">
      {/* Division */}
      <div className="space-y-2">
        <Label>Seven Express Division</Label>
        <select 
          className="w-full border rounded-md p-2 bg-white"
          onChange={handleDivisionChange}
        >
          <option value="">Select Division</option>
          {divisions.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>

      {/* District */}
      <div className="space-y-2">
        <Label>District</Label>
        <select 
          className="w-full border rounded-md p-2 bg-white"
          onChange={handleDistrictChange}
          disabled={!selectedDiv}
        >
          <option value="">Select District</option>
          {districts.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>

      {/* Area */}
      <div className="space-y-2">
        <Label>Area / Thana</Label>
        <select 
          className="w-full border rounded-md p-2 bg-white"
          disabled={!selectedDis}
          onChange={(e) => onLocationSelect(e.target.value)} // মেইন ফর্মে ID পাঠানো
        >
          <option value="">Select Area</option>
          {areas.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      </div>
    </div>
  );
}