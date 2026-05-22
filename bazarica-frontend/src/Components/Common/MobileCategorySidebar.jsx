"use client";

import { useState } from "react";
import { Drawer, DrawerContent, DrawerTrigger, DrawerHeader, DrawerTitle, DrawerDescription, DrawerClose } from "@/components/ui/drawer";
import { ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";

const categories = [
    {
        title: "Electronics & Gadgets",
        subcategories: [
            "Mobile Phones & Accessories",
            "Laptops & Accessories",
            "Audio & Wearables",
            "TV & Home Entertainment",
            "Smart Home Devices",
        ],
    },
    {
        title: "Fashion & Lifestyle",
        subcategories: [
            "Women’s Fashion",
            "Men’s Fashion",
            "Shoes & Bags",
            "Watches & Accessories",
        ],
    },
    {
        title: "Home & Living",
        subcategories: [
            "Furniture",
            "Kitchen & Dining",
            "Home Décor & Lighting",
            "Bedding & Storage",
        ],
    },
    {
        title: "Health & Beauty",
        subcategories: [
            "Skincare & Haircare",
            "Makeup & Fragrance",
            "Men’s Grooming",
            "Health & Fitness Products",
        ],
    },
    {
        title: "Mother, Baby & Kids",
        subcategories: [
            "Baby Clothing & Accessories",
            "Toys & Educational Games",
            "Diapers & Baby Care",
        ],
    },
    {
        title: "Groceries & Daily Essentials",
        subcategories: [
            "Food Staples",
            "Snacks & Beverages",
            "Cleaning & Household Supplies",
            "Pet Food & Supplies",
        ],
    },
    {
        title: "Automotive & Tools",
        subcategories: [
            "Car & Bike Accessories",
            "Tools & Maintenance",
            "Safety Gear",
        ],
    },
    {
        title: "Books, Stationery & Hobbies",
        subcategories: [
            "Books & Novels",
            "Office & School Stationery",
            "Art & Craft Supplies",
        ],
    },
    {
        title: "Jewellery & Accessories",
        subcategories: ["Gold & Diamond", "Silver & Artificial Jewellery"],
    },

    { title: "Poultry", subcategories: ["Poultry Medicine","Poultry Feed", "Poultry Equipment","Poultry Supplements","Poultry Farming Tools",] },
];

export default function MobileCategorySidebar({ isOpen, setIsOpen }) {
  const [openIndex, setOpenIndex] = useState(null);

  const handleToggle = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      {/* Trigger is not needed here because we control via footer */}
      <DrawerContent className="h-[90vh] rounded-t-2xl bg-white flex flex-col z-[10000]">
        <DrawerHeader className="pb-2">
          <DrawerTitle>Browse Categories</DrawerTitle>
          <DrawerDescription>Tap a parent to view subcategories</DrawerDescription>
        </DrawerHeader>

        <div className="px-4 pb-6 overflow-y-auto flex-1">
          <div className="space-y-2">
            {categories.map((cat, index) => (
              <div key={index}>
                <button
                  type="button"
                  onClick={() => handleToggle(index)}
                  className="w-full flex justify-between items-center px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-left text-gray-800 font-medium transition-all"
                >
                  {cat.title}
                  {openIndex === index ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>

                {openIndex === index && (
                  <div className="ml-4 mt-2 space-y-1">
                    {cat.subcategories.map((sub, idx) => (
                      <Link
                        key={idx}
                        href={{
                          pathname: "/products",
                          query: { category: sub },
                        }}
                        className="block text-sm text-gray-600 py-1 px-3 rounded hover:bg-orange-100 transition"
                        onClick={() => setIsOpen(false)}
                      >
                        {sub}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <DrawerClose asChild>
          <button className="p-4 text-center text-gray-500 hover:text-gray-800">Close</button>
        </DrawerClose>
      </DrawerContent>
    </Drawer>
  );
}
