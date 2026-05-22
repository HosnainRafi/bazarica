'use client'
import React, { useState } from "react";
import { ChevronDown, HelpCircle, Heart, Star } from "lucide-react";

const faqData = [
    {
        question: "Bazarica কী এবং কেন এটি সেরা?",
        answer:
            "Bazarica একটি আধুনিক অনলাইন মার্কেটপ্লেস যেখানে আপনি নিশ্চিন্তে কেনাকাটা করতে পারেন। আমরা দিচ্ছি ১০০% অরিজিনাল প্রোডাক্টের নিশ্চয়তা এবং দ্রুততম ডেলিভারি সার্ভিস।",
    },
    {
        question: "আমি কি পছন্দের পণ্যগুলো সেভ করে রাখতে পারব?",
        answer:
            "হ্যাঁ! আপনি যেকোনো প্রোডাক্টের ওপর থাকা হার্ট (Favorite) আইকনে ক্লিক করে সেটি আপনার পছন্দের তালিকায় সেভ করে রাখতে পারেন। পরবর্তীতে আপনার প্রোফাইল থেকে সহজেই সেগুলো খুঁজে পাবেন।",
    },
    {
        question: "অর্ডার করার নিয়ম কী?",
        answer:
            "খুবই সহজ! পছন্দের পণ্যটি নির্বাচন করুন, 'Add to Cart' দিন এবং চেকআউট পেজে গিয়ে আপনার ঠিকানা ও পেমেন্ট মেথড নিশ্চিত করে অর্ডার সম্পন্ন করুন।",
    },
    {
        question: "পেমেন্ট মেথডগুলো কী কী?",
        answer:
            "আমরা ক্যাশ অন ডেলিভারি (COD) ছাড়াও বিকাশ, নগদ, রকেট এবং যেকোনো ডেবিট/ক্রেডিট কার্ডের মাধ্যমে পেমেন্ট গ্রহণ করি। আমাদের পেমেন্ট গেটওয়ে সম্পূর্ণ নিরাপদ।",
    },
    {
        question: "ডেলিভারি পেতে কতদিন সময় লাগবে?",
        answer:
            "সাধারণত ঢাকা সিটির ভেতর ১-২ দিন এবং সারা বাংলাদেশে ৩-৫ কর্মদিবসের মধ্যে আমরা ডেলিভারি নিশ্চিত করি।",
    },
    {
        question: "রিটার্ন বা এক্সচেঞ্জ পলিসি কেমন?",
        answer:
            "পণ্য হাতে পাওয়ার পর কোনো ত্রুটি থাকলে ৭ দিনের মধ্যে আমাদের সাপোর্ট টিমে যোগাযোগ করে আপনি ফ্রিতে রিটার্ন বা এক্সচেঞ্জ করতে পারবেন।",
    },
];

const FaqPage = () => {
    return (
        <main className="min-h-screen bg-[#fafafa] selection:bg-red-100 selection:text-red-600 font-sans">
            {/* Header Section */}
            <div className="relative overflow-hidden bg-white border-b border-gray-100 py-16 md:py-24">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl opacity-5">
                    <Star className="w-64 h-64 text-red-500 absolute -top-20 -left-20 rotate-12" />
                    <Heart className="w-48 h-48 text-red-500 absolute -bottom-10 -right-10 -rotate-12" />
                </div>
                
                <div className="max-w-4xl mx-auto px-6 relative z-10 text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-bold uppercase tracking-wider mb-6">
                        <HelpCircle className="w-4 h-4" /> Help Center
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 tracking-tight">
                        Frequently Asked <span className="text-red-600">Questions</span>
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed italic">
                        আপনার কেনাকাটাকে আরও সহজ ও আনন্দদায়ক করতে আমরা সবসময় প্রস্তুত। নিচের উত্তরগুলো আপনাকে সাহায্য করবে।
                    </p>
                </div>
            </div>

            {/* Accordion Section */}
            <section className="max-w-4xl mx-auto px-6 py-12 -mt-10">
                <div className="space-y-4">
                    {faqData.map((item, index) => (
                        <FaqItem 
                            key={index} 
                            question={item.question} 
                            answer={item.answer} 
                            index={index}
                        />
                    ))}
                </div>

                {/* Support Card */}
                <div className="mt-16 bg-white rounded-3xl p-8 shadow-sm border border-gray-100 text-center">
                    <h3 className="text-xl font-bold text-gray-800 mb-2">আরও কিছু জানতে চান?</h3>
                    <p className="text-gray-500 mb-6">আমাদের কাস্টমার কেয়ার প্রতিনিধিরা আপনাকে সাহায্য করার জন্য অপেক্ষায় আছেন।</p>
                    <div className="flex flex-wrap justify-center gap-4">
                        <a href="mailto:support@bazarica.com" className="flex items-center gap-2 bg-gray-50 hover:bg-red-50 text-gray-700 hover:text-red-600 px-6 py-3 rounded-2xl transition-all font-semibold border border-gray-100">
                            info@bazaricabd.com
                        </a>
                        <a href="tel:+8801328635409" className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-2xl transition-all font-semibold shadow-lg shadow-red-200">
                            +8801328635409
                        </a>
                    </div>
                </div>
            </section>

            <footer className="text-center pb-12 text-sm text-gray-400">
                © {new Date().getFullYear()} <span className="font-bold text-red-500">Bazarica</span> | Premium Shopping Experience
            </footer>
        </main>
    );
};

const FaqItem = ({ question, answer, index }) => {
    const [open, setOpen] = useState(false);

    return (
        <div 
            className={`group border transition-all duration-300 rounded-2xl overflow-hidden ${
                open 
                ? "border-red-200 bg-white shadow-md shadow-red-50" 
                : "border-gray-200 bg-white hover:border-red-300 shadow-sm"
            }`}
        >
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between px-6 py-5 text-left focus:outline-none"
            >
                <div className="flex items-center gap-4">
                    <span className={`text-sm font-bold w-6 h-6 flex items-center justify-center rounded-lg transition-colors ${
                        open ? "bg-red-600 text-white" : "bg-gray-100 text-gray-400 group-hover:bg-red-50 group-hover:text-red-500"
                    }`}>
                        {index + 1}
                    </span>
                    <span className={`text-lg font-bold tracking-tight transition-colors ${
                        open ? "text-red-600" : "text-gray-700"
                    }`}>
                        {question}
                    </span>
                </div>
                <div className={`p-1 rounded-full transition-transform duration-300 ${open ? "rotate-180 bg-red-100 text-red-600" : "text-gray-400"}`}>
                    <ChevronDown className="w-5 h-5" />
                </div>
            </button>
            
            <div className={`transition-all duration-300 ease-in-out ${
                open ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
            }`}>
                <div className="px-16 pb-6 text-gray-600 text-base leading-relaxed border-t border-gray-50 pt-4">
                    {answer}
                </div>
            </div>
        </div>
    );
};

export default FaqPage;