'use client'
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  HelpCircle,
  ShoppingCart,
  Package,
  CreditCard,
  Truck,
  AlertCircle,
  Phone,
  Mail,
  MessageCircle,
  Send,
  Heart
} from "lucide-react";
import axios from "axios";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../../../Components/ui/accordion";

const HelpSupport = () => {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/contact`, formData);
      alert("আপনার বার্তা সফলভাবে পাঠানো হয়েছে!");
      setFormData({ name: "", email: "", message: "" });
    } catch (error) {
      alert("দুঃখিত, আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  const faqItems = [
    {
      icon: HelpCircle,
      question: "Bazarica কী?",
      answer: "Bazarica একটি স্মার্ট অনলাইন শপিং প্ল্যাটফর্ম যেখানে আপনি দেশের যেকোন প্রান্ত থেকে পছন্দের পণ্য কিনতে পারেন। আমাদের লক্ষ্য হলো নির্ভরযোগ্য, মানসম্মত এবং সুবিধাজনক মার্কেটপ্লেস প্রদান।"
    },
    {
      icon: Heart,
      question: "ফেভারিট প্রোডাক্ট অপশনটি কিভাবে কাজ করে?",
      answer: "আপনি আপনার পছন্দের পণ্যগুলো 'Wishlist' বা হার্ট আইকনে ক্লিক করে সেভ করে রাখতে পারেন, যা পরবর্তীতে প্রোডাক্ট পেজ থেকে সহজেই খুঁজে পাওয়া যাবে।"
    },
    {
      icon: ShoppingCart,
      question: "কিভাবে অর্ডার করবেন?",
      answer: (
        <div className="space-y-2">
          <p>অর্ডার করার সহজ ধাপসমূহ:</p>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            <li className="flex items-center gap-2 bg-gray-50 p-2 rounded-lg border border-gray-100 italic">
              <span className="w-5 h-5 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xs font-bold">1</span>
              পছন্দের পণ্যটি নির্বাচন করুন
            </li>
            <li className="flex items-center gap-2 bg-gray-50 p-2 rounded-lg border border-gray-100 italic">
              <span className="w-5 h-5 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xs font-bold">2</span>
              Add to Cart-এ ক্লিক করুন
            </li>
          </ul>
          <p className="text-xs text-red-500 font-medium">প্রো টিপ: আপনার সঠিক ঠিকানা নিশ্চিত করুন দ্রুত ডেলিভারির জন্য।</p>
        </div>
      )
    },
    {
      icon: CreditCard,
      question: "পেমেন্ট এবং সিকিউরিটি",
      answer: "আমরা ক্যাশ অন ডেলিভারি এবং সকল প্রকার অনলাইন পেমেন্ট (বিকাশ, নগদ, ভিসা, মাস্টারকার্ড) গ্রহণ করি। আপনার সকল তথ্য SSL সিকিউরিটি দ্বারা এনক্রিপ্ট করা থাকে।"
    },
    {
      icon: Truck,
      question: "ডেলিভারি পলিসি",
      answer: "সাধারণত ঢাকা সিটির ভেতরে ২-৩ দিন এবং ঢাকার বাইরে ৩-৫ কর্মদিবসের মধ্যে ডেলিভারি সম্পন্ন হয়।"
    }
  ];

  return (
    <div className="min-h-screen bg-[#fafafa] py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-red-500 shadow-xl shadow-red-200 mb-6 rotate-3">
            <HelpCircle className="w-10 h-10 text-white -rotate-3" />
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
            How can we <span className="text-red-600">help you?</span>
          </h1>
          <p className="text-gray-500 max-w-lg mx-auto italic">
            বাজারিকা কাস্টমার সাপোর্ট টিম সর্বদা আপনার সেবায় নিয়োজিত।
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-8">
          
          {/* FAQ Section */}
          <section className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-1.5 h-8 bg-red-500 rounded-full" />
                <h2 className="text-2xl font-bold text-gray-800">সচরাচর জিজ্ঞাসিত প্রশ্ন (FAQ)</h2>
              </div>

              <Accordion type="single" collapsible className="space-y-4">
                {faqItems.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <AccordionItem
                      key={index}
                      value={`item-${index}`}
                      className="border rounded-2xl px-5 py-1 hover:bg-gray-50/50 transition-all duration-300 border-gray-100 shadow-sm"
                    >
                      <AccordionTrigger className="hover:no-underline group">
                        <div className="flex items-center gap-4 text-left">
                          <div className="p-2.5 rounded-xl bg-red-50 text-red-600 group-hover:bg-red-500 group-hover:text-white transition-colors duration-300">
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="font-semibold text-gray-700">{item.question}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="text-gray-600 leading-relaxed pt-2 pb-4 pl-14">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            </div>
          </section>

          {/* Contact Section */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Quick Contact Cards */}
            <div className="lg:col-span-1 space-y-4">
               <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4 hover:border-red-200 transition-colors">
                  <div className="bg-red-50 p-3 rounded-2xl text-red-500">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Call Us Anytime</p>
                    <p className="font-bold text-gray-800">01328635409</p>
                  </div>
               </div>
               <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4 hover:border-red-200 transition-colors">
                  <div className="bg-red-50 p-3 rounded-2xl text-red-500">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Email Support</p>
                    <p className="font-bold text-gray-800 text-sm">info@bazaricabd.com</p>
                  </div>
               </div>
               <div className="bg-red-600 p-6 rounded-3xl shadow-lg shadow-red-200 text-white">
                  <MessageCircle className="w-8 h-8 mb-4 opacity-80" />
                  <h3 className="font-bold text-lg mb-1">লাইভ চ্যাট</h3>
                  <p className="text-sm opacity-90">আমাদের প্রতিনিধিরা অনলাইনে আছেন। দ্রুত উত্তরের জন্য মেসেজ দিন।</p>
               </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">
              <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                মেসেজ পাঠান
              </h3>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-600 ml-1">আপনার নাম</label>
                    <Input
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Rohim Khan"
                      className="bg-gray-50 border-none h-12 focus-visible:ring-2 focus-visible:ring-red-500/20"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-600 ml-1">ইমেইল ঠিকানা</label>
                    <Input
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="email@example.com"
                      className="bg-gray-50 border-none h-12 focus-visible:ring-2 focus-visible:ring-red-500/20"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-600 ml-1">আপনার বার্তা</label>
                  <Textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="কিভাবে আমরা আপনাকে সাহায্য করতে পারি?"
                    className="bg-gray-50 border-none min-h-[120px] focus-visible:ring-2 focus-visible:ring-red-500/20"
                    required
                  />
                </div>
                <Button
                  disabled={loading}
                  className="w-full h-12 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-md transition-all shadow-md shadow-red-100 group"
                >
                  {loading ? "পাঠানো হচ্ছে..." : (
                    <>
                      বার্তা পাঠান 
                      <Send className="w-4 h-4 ml-2 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </>
                  )}
                </Button>
              </form>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="text-center mt-16 pt-8 border-t border-gray-100 text-gray-400 text-sm">
          <p>© {new Date().getFullYear()} <span className="font-bold text-red-500">Bazarica</span> | All Rights Reserved</p>
        </footer>
      </div>
    </div>
  );
};

export default HelpSupport;