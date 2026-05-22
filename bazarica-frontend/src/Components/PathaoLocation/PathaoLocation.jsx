"use client";
import { useSession } from "next-auth/react";
import React, { useState, useEffect } from "react";

const LocationSelector = ({ onLocationChange }) => {
  const [cities, setCities] = useState([]);
  const [zones, setZones] = useState([]);
  const [areas, setAreas] = useState([]);
  const {data: session} = useSession()
  const [selectedCity, setSelectedCity] = useState({ id: "", name: "" });
  const [selectedZone, setSelectedZone] = useState({ id: "", name: "" });
  const [selectedArea, setSelectedArea] = useState({ id: "", name: "" });

  const [loading, setLoading] = useState(false);

  // ১. পেজ লোড হলে সিটি লিস্ট আনা
  useEffect(() => {
    const fetchCities = async () => {
      try {
        const res = await fetch("/api/location-pathao?type=city");
        const result = await res.json();
        // Pathao API response structure can vary, handling both cases
        const cityData = result.data?.data || result.data || [];
        setCities(cityData);
      } catch (err) {
        console.error("Failed to fetch cities", err);
      }
    };
    fetchCities();
  }, []);

  // ২. সিটি সিলেক্ট করলে জোন আনা
  const handleCityChange = async (e) => {
    const cityId = e.target.value;
    const cityName = e.target.options[e.target.selectedIndex].text;

    setSelectedCity({ id: cityId, name: cityName });
    setSelectedZone({ id: "", name: "" });
    setSelectedArea({ id: "", name: "" });
    setZones([]);
    setAreas([]);

    if (!cityId) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/location-pathao?type=zone&id=${cityId}`);
      const result = await res.json();
      const zoneData = result.data?.data || result.data || [];
      setZones(zoneData);
    } catch (err) {
      console.error("Failed to fetch zones", err);
    } finally {
      setLoading(false);
    }
  };

  // ৩. জোন সিলেক্ট করলে এরিয়া আনা
  const handleZoneChange = async (e) => {
    const zoneId = e.target.value;
    const zoneName = e.target.options[e.target.selectedIndex].text;

    setSelectedZone({ id: zoneId, name: zoneName });
    setSelectedArea({ id: "", name: "" });
    setAreas([]);

    if (!zoneId) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/location-pathao?type=area&id=${zoneId}`);
      const result = await res.json();
      const areaData = result.data?.data || result.data || [];
      setAreas(areaData);
    } catch (err) {
      console.error("Failed to fetch areas", err);
    } finally {
      setLoading(false);
    }
  };

  // ৪. এরিয়া সিলেক্ট করা এবং ফাইনাল ডাটা প্যারেন্টকে পাঠানো
  const handleAreaChange = (e) => {
    const areaId = e.target.value;
    const areaName = e.target.options[e.target.selectedIndex].text;

    const finalLocation = {
      city_id: selectedCity.id,
      city_name: selectedCity.name,
      zone_id: selectedZone.id,
      zone_name: selectedZone.name,
      area_id: areaId,
      area_name: areaName,
    };

    setSelectedArea({ id: areaId, name: areaName });
    if (onLocationChange) onLocationChange(finalLocation);
  };

  return (
    <div className="w-full bg-white border rounded-xl shadow-sm overflow-hidden">
      <div className="p-4 bg-gray-50 border-b">
       { 
       session?.user?.role === 'seller'?   <h3 className="text-md font-bold text-gray-800"> Your Location</h3> : <h3 className="text-md font-bold text-gray-800">Delivery Location</h3>
       }
       
      </div>

      <div className="relative p-4">
        {/* Responsive Grid: Mobile এ ১ কলাম, Desktop এ ৩ কলাম */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* City Selection */}
          <div className="flex flex-col">
            <label className="text-xs font-semibold text-gray-500 uppercase mb-1 ml-1">City</label>
            <select
              className="w-full p-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all cursor-pointer"
              onChange={handleCityChange}
              value={selectedCity.id}
            >
              <option value="">Select City</option>
              {cities.map((city) => (
                <option key={city.city_id} value={city.city_id}>
                  {city.city_name}
                </option>
              ))}
            </select>
          </div>

          {/* Zone Selection */}
          <div className="flex flex-col">
            <label className="text-xs font-semibold text-gray-500 uppercase mb-1 ml-1">Zone</label>
            <select
              className="w-full p-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:bg-gray-100 disabled:cursor-not-allowed cursor-pointer"
              onChange={handleZoneChange}
              value={selectedZone.id}
              disabled={!selectedCity.id || loading}
            >
              <option value="">Select Zone</option>
              {zones.map((zone) => (
                <option key={zone.zone_id} value={zone.zone_id}>
                  {zone.zone_name}
                </option>
              ))}
            </select>
          </div>

          {/* Area Selection */}
          <div className="flex flex-col">
            <label className="text-xs font-semibold text-gray-500 uppercase mb-1 ml-1">Area</label>
            <select
              className="w-full p-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:bg-gray-100 disabled:cursor-not-allowed cursor-pointer"
              onChange={handleAreaChange}
              value={selectedArea.id}
              disabled={!selectedZone.id || loading}
            >
              <option value="">Select Area</option>
              {areas.map((area) => (
                <option key={area.area_id} value={area.area_id}>
                  {area.area_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Loading Overlay: এটি UI ব্রেক করা রোধ করবে */}
        {loading && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center z-10">
            <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-full shadow-md border">
              <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs font-medium text-gray-600">Loading Locations...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationSelector;