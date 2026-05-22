import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapPin, Globe, Landmark } from 'lucide-react'; // আইকন ব্যবহারের জন্য

const RedXLocationSelector = ({ onLocationSelect }) => {
    const [allAreas, setAllAreas] = useState([]);
    const [divisions, setDivisions] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [areas, setAreas] = useState([]);

    const [selectedDivision, setSelectedDivision] = useState("");
    const [selectedDistrict, setSelectedDistrict] = useState("");

    useEffect(() => {
        const fetchAreas = async () => {
            try {
                const response = await axios.get(`${process.env.NEXT_PUBLIC_CURIOR_URL}/areas`, {
                    headers: { 'API-ACCESS-TOKEN': `Bearer ${process.env.NEXT_PUBLIC_REDX_JWT_SECRET}` }
                });
                const data = response.data.areas;
                setAllAreas(data);
                
                const uniqueDivisions = [...new Set(data.map(item => item.division_name))];
                setDivisions(uniqueDivisions);
            } catch (error) {
                console.error("Error fetching RedX areas", error);
            }
        };
        fetchAreas();
    }, []);

    const handleDivisionChange = (e) => {
        const divName = e.target.value;
        setSelectedDivision(divName);
        const filteredDistricts = [...new Set(allAreas.filter(a => a.division_name === divName).map(a => a.district_name))];
        setDistricts(filteredDistricts);
        setAreas([]); 
        setSelectedDistrict(""); 
    };

    const handleDistrictChange = (e) => {
        const distName = e.target.value;
        setSelectedDistrict(distName);
        const filteredAreas = allAreas.filter(a => a.district_name === distName);
        setAreas(filteredAreas);
    };
    const handleAreaChange = (e) => {
        const areaId = e.target.value;
        if (!areaId) return;

        // আইডি দিয়ে পুরো এরিয়া অবজেক্টটি খুঁজে বের করা
        const selectedArea = areas.find(a => a.id.toString() === areaId);

        if (selectedArea) {
            // এখন আমরা ID এবং Name দুটোই অবজেক্ট আকারে পাঠাচ্ছি
            onLocationSelect({
                id: Number(selectedArea.id),
                name: selectedArea.name
            });
        }
    };

    // ড্রপডাউনের জন্য কমন ডিজাইন ক্লাস
    const selectClass = `
        w-full h-12 pl-10 pr-4 py-2 text-sm bg-white border-2 border-gray-100 
        rounded-xl outline-none transition-all duration-200
        focus:border-orange-500 focus:ring-4 focus:ring-orange-100
        disabled:bg-gray-50 disabled:cursor-not-allowed appearance-none
    `;

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
            
            {/* Division Select */}
            <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <Globe className="w-4 h-4" />
                </div>
                <select 
                    onChange={handleDivisionChange} 
                    className={selectClass}
                    value={selectedDivision}
                >
                    <option value="">Division</option>
                    {divisions.map(div => <option key={div} value={div}>{div}</option>)}
                </select>
            </div>

            {/* District Select */}
            <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <Landmark className="w-4 h-4" />
                </div>
                <select 
                    onChange={handleDistrictChange} 
                    disabled={!selectedDivision}
                    className={selectClass}
                    value={selectedDistrict}
                >
                    <option value="">District</option>
                    {districts.map(dist => <option key={dist} value={dist}>{dist}</option>)}
                </select>
            </div>

            {/* Area Select */}
            <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <MapPin className="w-4 h-4" />
                </div>
                <select 
                    onChange={handleAreaChange} 
                    disabled={!selectedDistrict}
                    className={`${selectClass} `} // এরিয়া ড্রপডাউন হাইলাইট
                >
                    <option value="">Area/Thana</option>
                    {areas.map(area => (
                        <option key={area.id} value={area.id} >
                            {area.name}
                        </option>
                    ))}
                </select>
            </div>

        </div>
    );
};

export default RedXLocationSelector;