"use client";
import { useState } from "react";
import { MoreHorizontal, ChevronRight } from "lucide-react";

export default function CategoryDropdown() {
  const [open, setOpen] = useState(false);

  const categories = [
    {
      name: "Electronics & Gadgets",
      sub: [
        "Mobile Phones & Accessories",
        "Laptops & Accessories",
        "Audio & Wearables",
        "TV & Home Entertainment",
        "Smart Home Devices",
      ],
    },
    {
      name: "Fashion & Lifestyle",
      sub: ["Women’s Fashion", "Men’s Fashion", "Shoes & Bags", "Watches & Accessories"],
    },
    {
      name: "Home & Living",
      sub: ["Furniture", "Kitchen & Dining", "Home Décor & Lighting", "Bedding & Storage"],
    },
    {
      name: "Health & Beauty",
      sub: ["Skincare & Haircare", "Makeup & Fragrance", "Men’s Grooming", "Health & Fitness Products"],
    },
    {
      name: "Mother, Baby & Kids",
      sub: ["Baby Clothing & Accessories", "Toys & Educational Games", "Diapers & Baby Care"],
    },
    {
      name: "Groceries & Daily Essentials",
      sub: ["Food Staples", "Snacks & Beverages", "Cleaning & Household Supplies", "Pet Food & Supplies"],
    },
    {
      name: "Automotive & Tools",
      sub: ["Car & Bike Accessories", "Tools & Maintenance", "Safety Gear"],
    },
    {
      name: "Books, Stationery & Hobbies",
      sub: ["Books & Novels", "Office & School Stationery", "Art & Craft Supplies"],
    },
    {
      name: "Jewellery & Accessories",
      sub: ["Gold & Diamond", "Silver & Artificial Jewellery"],
    },
  ];

  return (
    <div className="relative inline-block text-left">
      {/* 3-dot button */}
      <button
        onClick={() => setOpen(!open)}
        className="p-2 rounded-full hover:bg-gray-100 border"
      >
        <MoreHorizontal size={22} />
      </button>

      {/* Dropdown menu */}
      {open && (
        <div className="absolute left-0 mt-2 w-72 bg-white shadow-lg rounded-lg border z-50 max-h-[70vh] overflow-y-auto">
          {categories.map((cat) => (
            <div
              key={cat.name}
              className="border-b last:border-0 group hover:bg-gray-50 transition"
            >
              <div className="flex justify-between items-center px-4 py-3 cursor-pointer">
                <span className="font-semibold text-gray-800">{cat.name}</span>
                <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-gray-700" />
              </div>
              <div className="pl-6 pb-3 hidden group-hover:block">
                {cat.sub.map((sub, i) => (
                  <p
                    key={i}
                    className="text-sm text-gray-600 py-1 hover:text-blue-600 cursor-pointer"
                  >
                    {sub}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
