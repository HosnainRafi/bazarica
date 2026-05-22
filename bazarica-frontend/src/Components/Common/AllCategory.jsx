"use client";

import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
    import Link from "next/link";
import { FaListUl } from "react-icons/fa";

const categories = [
    { title: "Electronics & Gadgets", subcategories: ["Mobile Phones & Accessories", "Laptops & Accessories", "Audio & Wearables", "TV & Home Entertainment", "Smart Home Devices"] },
    { title: "Fashion & Lifestyle", subcategories: ["Womens Fashion", "Mens Fashion", "Shoes & Bags", "Watches & Accessories"] },
    { title: "Home & Living", subcategories: ["Furniture", "Kitchen & Dining", "Home Décor & Lighting", "Bedding & Storage"] },
    { title: "Health & Beauty", subcategories: ["Skincare & Haircare", "Makeup & Fragrance", "Mens Grooming", "Health & Fitness Products"] },
    { title: "Mother, Baby & Kids", subcategories: ["Baby Clothing & Accessories", "Toys & Educational Games", "Diapers & Baby Care"] },
    { title: "Groceries & Daily Essentials", subcategories: ["Food Staples", "Snacks & Beverages", "Cleaning & Household Supplies", "Pet Food & Supplies"] },
    { title: "Automotive & Tools", subcategories: ["Car & Bike Accessories", "Tools & Maintenance", "Safety Gear"] },
    { title: "Books, Stationery & Hobbies", subcategories: ["Books & Novels", "Office & School Stationery", "Art & Craft Supplies"] },
    { title: "Jewellery & Accessories", subcategories: ["Gold & Diamond", "Silver & Artificial Jewellery"] },
     { title: "Poultry", subcategories: ["Poultry Medicine","Poultry Feed", "Poultry Equipment","Poultry Supplements","Poultry Farming Tools",] },
];

const AllCategory = ({ mobile }) => {
    const [open, setOpen] = useState(false);
    const closeMenu = () => setOpen(false);

    //  MOBILE CATEGORY BUTTON (No border, clean look)
    if (mobile) {
        return (
            <div className="flex flex-col items-center justify-center cursor-pointer select-none">
                <div className="flex items-center justify-center w-8 h-8">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-6 h-6 text-gray-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4 6h4V2H4v4zm6 0h4V2h-4v4zm6 0h4V2h-4v4zM4 14h4v-4H4v4zm6 0h4v-4h-4v4zm6 0h4v-4h-4v4zM4 22h4v-4H4v4zm6 0h4v-4h-4v4zm6 0h4v-4h-4v4z"
                        />
                    </svg>
                </div>
                <p className="text-[10px] text-gray-600 mt-1">Category</p>
            </div>
        );
    }

    // 🖥 DESKTOP DROPDOWN
    return (
        <div className="relative hidden lg:block">
            <DropdownMenu open={open} onOpenChange={setOpen}>
                <DropdownMenuTrigger asChild>
                    <button
                        className="flex items-center gap-3  text-gray-900 py-1 rounded-md   transition-all"
                    >
                        <FaListUl className="w-4 h-4 text-[#FF4647]" />
                        <span className="font-medium">All category</span>

                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5 text-[#FF4647] ml-auto"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="3"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M19 9l-7 7-7-7"
                            />
                        </svg>
                    </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                    className="w-80 max-h-[80vh] overflow-y-auto text-[16px] font-medium z-50"
                    align="start"
                >
                    {categories.map((category, idx) => (
                        <DropdownMenuSub key={idx}>
                            <DropdownMenuSubTrigger className="hover:bg-red-100 hover:pl-4 transition-all cursor-pointer">
                                {category.title}
                            </DropdownMenuSubTrigger>

                            <DropdownMenuSubContent>
                                {category.subcategories.map((sub, subIdx) => (
                                    <DropdownMenuItem key={subIdx} className="p-0 hover:bg-orange-50">
                                        <Link
                                            href={{ pathname: "/products", query: { category: sub } }}
                                            onClick={closeMenu}
                                            className="w-full h-full px-3 py-2 block hover:text-[#FF4647] transition-colors"
                                        >
                                            {sub}
                                        </Link>
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>
                    ))}

                    <DropdownMenuSeparator />

                    <DropdownMenuItem className="text-[15px] py-2 font-semibold hover:bg-red-50 cursor-pointer">
                        <Link
                            href="/products"
                            onClick={closeMenu}
                            className="w-full block px-3 py-2 hover:text-[#FF4647] transition-colors"
                        >
                            All Categories
                        </Link>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
};

export default AllCategory;
