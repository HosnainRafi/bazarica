"use client";

import { useState } from "react";
import Swal from "sweetalert2";
import {
  Store,
  FileText,
  TrendingUp,
  Shield,
  Award,
  MapPin,
  Info,
  Briefcase,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import courierData from "@/data/bd-locations";
import { usePostMyRequestMutation } from "../../../../redux/slices/sellerApi/sellerApi";
import { Checkbox } from "@/Components/ui/checkbox";
import RedXLocationSelector from "../../../Components/RedXLocation/RedXLocationSelector";
import PathaoLocation from "@/Components/PathaoLocation/PathaoLocation";
import Link from "next/link";

export default function BecomeSellerPage() {
  const [accepted, setAccepted] = useState(false);
  const [postRequest, { isLoading }] = usePostMyRequestMutation();
  
  const [formData, setFormData] = useState({
    fullName: "",
    companyName: "",
    email: "",
    phone: "01",
    address: "",
    division: "",
    district: "",
    thana: "",
    businessCategory: [],
    area_id: null,
    city_id: null,
    city_name: "",
    zone_id: null,
    zone_name: "",
    area_name: "",
    nidOrTradeLicense: "",
    businessType: "",
    description: "",
  });

  const categoriesList = [
    "Electronics & Gadgets",
    "Fashion & Lifestyle",
    "Home & Living",
    "Health & Beauty",
    "Mother, Baby & Kids",
    "Groceries & Daily Essentials",
    "Automotive & Tools",
    "Books, Stationery & Hobbies",
    "Jewellery & Accessories",
    "Poultry Medicine",
    "Poultry Feed",
    "Poultry Equipment",
    "Poultry Supplements",
    "Poultry Farming Tools",
  ];

  // Dropdown helpers
  const divisions = Object.keys(courierData);
  const districts = formData.division
    ? Object.keys(courierData[formData.division].districts)
    : [];
  const thanas =
    formData.district &&
    courierData[formData.division].districts[formData.district]?.thanas
      ? courierData[formData.division].districts[formData.district].thanas
      : [];

  // Form change handler
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!accepted) {
      Swal.fire("Please accept the Seller Policy before applying.");
      return;
    }
    if (!formData.area_id) {
      Swal.fire("Error", "Please select your RedX area/thana", "error");
      return;
    }

    try {
      await postRequest({ ...formData, termsAccepted: accepted }).unwrap();
      Swal.fire(
        "Request Sent!",
        "Your seller application has been submitted.",
        "success",
      );

      // Reset form
      setFormData({
        fullName: "",
        companyName: "",
        email: "",
        phone: "",
        address: "",
        businessCategory: [],
        division: "",
        district: "",
        thana: "",

        city_id: null,
        city_name: "",
        zone_id: null,
        zone_name: "",
        area_id: null,
        area_name: "",
        nidOrTradeLicense: "",
        businessType: "",
        description: "",
      });

      setAccepted(false);
    } catch (error) {
      console.error("Error submitting seller request:", error);
      Swal.fire(
        "Error!",
        "Something went wrong. Please try again later.",
        "error",
      );
    }
  };
  //handel category
  const handleCategoryChange = (category) => {
    setFormData((prev) => {
      if (prev.businessCategory.includes(category)) {
        return {
          ...prev,
          businessCategory: prev.businessCategory.filter((c) => c !== category),
        };
      } else {
        return {
          ...prev,
          businessCategory: [...prev.businessCategory, category],
        };
      }
    });
  };

  const benefits = [
    {
      icon: TrendingUp,
      title: "Grow Your Business",
      desc: "Reach millions of customers",
    },
    {
      icon: Shield,
      title: "Secure Platform",
      desc: "Safe and reliable payments",
    },
    {
      icon: Award,
      title: "Brand Recognition",
      desc: "Build your brand presence",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 shadow-lg mb-6">
            <Store className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Become a Bazarica Seller
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Join thousands of successful sellers and grow your business with
            Bangladesh&apos;s leading e-commerce platform.
          </p>
        </div>

        {/* Benefits */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {benefits.map((b, i) => {
            const Icon = b.icon;
            return (
              <div
                key={i}
                className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
              >
                <div className="w-14 h-14 rounded-xl bg-orange-100 flex items-center justify-center mb-4">
                  <Icon className="w-7 h-7 text-orange-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {b.title}
                </h3>
                <p className="text-gray-600">{b.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Seller Form */}
        <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-orange-500 to-orange-600" />
          <div className="p-8 md:p-12">
            {/* Seller Policy */}
            <div className="mb-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-orange-600" />
                </div>
                
                <h2 className="text-2xl font-bold text-gray-900">
                  Seller Policy
                </h2>
              </div>
              <div className="border-2 border-orange-200 rounded-2xl p-6 bg-gradient-to-br from-orange-50 to-white max-h-80 overflow-y-auto custom-scrollbar">
                <p className="text-gray-700">
                  Please read all seller terms and conditions carefully before
                  applying.
                </p>
              </div>
              <div className="flex items-start gap-3 mt-6 p-4 bg-orange-50 rounded-xl border border-orange-200">
                <Checkbox
                  id="accept-policy"
                  checked={accepted}
                  onCheckedChange={setAccepted}
                  className="mt-1 border-orange-300 data-[state=checked]:bg-orange-500"
                />
                <label
                  htmlFor="accept-policy"
                  className="text-gray-700 cursor-pointer"
                >
                  I agree to the{" "}
                  <Link href ="/seller-policy">

                 <strong className="text-orange-700">Seller Policy</strong>.
                
                </Link>
                 
                </label>
              </div>
            </div>

            {/* Application Form */}
            <form onSubmit={handleSubmit}>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">
                    Phone{" "}
                    <span className="ml-2 text-xs text-red-600 font-semibold"></span>{" "}
                  </Label>
                  <Input
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="01XXXXXXXXX"
                    maxLength={11}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2 mt-6">
                <Label htmlFor="address">Business Address</Label>
                <Textarea
                  name="address"
                  minLength={15}
                  maxLength={200}
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter complete address"
                />
              </div>
              {/* Business Categories Section */}
              <div className="space-y-4 mt-8">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                    <Briefcase className="w-4 h-4 text-orange-600" />
                  </div>
                  <Label className="text-lg font-semibold text-gray-800">
                    What do you want to sell?
                  </Label>
                </div>

                <div className="p-6 bg-white rounded-3xl border-2 border-gray-100 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {categoriesList.map((category) => (
                    <label
                      key={category}
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all duration-200 ${
                        formData.businessCategory.includes(category)
                          ? "border-orange-500 bg-orange-50 ring-1 ring-orange-200"
                          : "border-gray-100 hover:border-orange-200"
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="w-4 h-4 accent-orange-600 cursor-pointer"
                        checked={formData.businessCategory.includes(category)}
                        onChange={() => handleCategoryChange(category)}
                      />
                      <span
                        className={`text-sm font-medium ${
                          formData.businessCategory.includes(category)
                            ? "text-orange-900"
                            : "text-gray-600"
                        }`}
                      >
                        {category}
                      </span>
                    </label>
                  ))}
                </div>
                {formData.businessCategory.length === 0 && (
                  <p className="text-xs text-orange-400 italic ml-2">
                    * Select at least one category to help us understand your
                    business.
                  </p>
                )}
              </div>

              {/* ******************* custom Location Select ***************************************/}
              {/* <div className="grid md:grid-cols-3 gap-4 mt-6">
                <div className="space-y-2">
                  <Label htmlFor="division">Division</Label>
                  <select
                    name="division"
                    value={formData.division}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        division: e.target.value,
                        district: "",
                        thana: "",
                      })
                    }
                    className="w-full border rounded-md p-2"
                  >
                    <option value="">Select Division</option>
                    {divisions.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="district">District</Label>
                  <select
                    name="district"
                    value={formData.district}
                    onChange={(e) =>
                      setFormData({ ...formData, district: e.target.value, thana: "" })
                    }
                    className="w-full border rounded-md p-2"
                    disabled={!formData.division}
                  >
                    <option value="">Select District</option>
                    {districts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="thana">Thana / Area</Label>
                  <select
                    name="thana"
                    value={formData.thana}
                    onChange={handleChange}
                    className="w-full border rounded-md p-2"
                    disabled={!formData.district}
                  >
                    <option value="">Select Thana</option>
                    {thanas.map((t, i) => (
                      <option key={i} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div> */}
              {/* ******************* custom Location Select end ***************************************/}
              <div className="space-y-4 mt-8">
                {/* Label with Icon */}
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                    <MapPin className="w-4 h-4 text-orange-600" />
                  </div>
                  <Label className="text-lg font-semibold text-gray-800">
                    Pick Your Delivery Location
                  </Label>
                </div>

                {/* Main Container */}
                <div className="relative group transition-all duration-300 ease-in-out">
                  <div className="p-6 bg-white rounded-3xl border-2 border-gray-100 shadow-sm group-hover:border-orange-200 group-hover:shadow-md transition-all">
                    {/* Component */}
                    {/* <RedXLocationSelector
        onLocationSelect={(location) => {
          console.log("Selected RedX Area ID:", location.id);
          setFormData({ ...formData, areaId: location.id });
        }}
      /> */}
                    <PathaoLocation
                      onLocationChange={(location) => {
                        console.log("Selected Pathao Location:", location);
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
                    {/* Selected Feedback UI */}
                    {formData.area_id ? (
                      <div className="mt-4 flex items-center gap-2 p-3 bg-green-50 rounded-xl border border-green-100 animate-in fade-in slide-in-from-top-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <p className="text-sm font-medium text-green-700">
                          Location Verified!{" "}
                          <span className="text-green-500/70 ml-1">
                            #ID: {formData.area_id} {formData.city_name}{" "}
                            {formData.zone_name} {formData.area_name}
                          </span>
                        </p>
                      </div>
                    ) : (
                      <p className="mt-4 text-xs text-gray-400 italic flex items-center gap-1">
                        <Info className="w-3 h-3" /> Please select division,
                        district, and area to continue.
                      </p>
                    )}
                  </div>

                  {/* Decorative element */}
                  <div className="absolute -z-10 inset-0 bg-gradient-to-r from-orange-50 to-transparent blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>

              <div className="space-y-2 mt-6">
                <Label htmlFor="nidOrTradeLicense">NID / Trade License</Label>
                <Input
                  name="nidOrTradeLicense"
                  value={formData.nidOrTradeLicense}
                  onChange={handleChange}
                />
              </div>

              <div className="mt-10">
                <Button
                  type="submit"
                  disabled={!accepted || isLoading}
                  className="w-full h-14 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold text-lg shadow-lg hover:shadow-xl disabled:opacity-50"
                >
                  {isLoading ? (
                    "Submitting..."
                  ) : (
                    <>
                      <Store className="w-6 h-6 mr-2" />
                      Submit Seller Application
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
