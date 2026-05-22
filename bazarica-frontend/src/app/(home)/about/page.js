"use client";
import React from "react";
import { motion } from "framer-motion";
import { 
  LucideShieldCheck, 
  LucideShoppingBag, 
  LucideSmile, 
  LucideTruck, 
  LucideHeart, 
  LucideUsers 
} from "lucide-react";
import { FaQuoteLeft, FaQuoteRight } from "react-icons/fa6";
import Link from "next/link";

const AboutPage = () => {
  // Animation Variants
  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  return (
    <section className=" text-gray-800 overflow-hidden">
      
      {/* --- Hero Section --- */}
      <div className="relative bg-gradient-to-br from-red-50 to-orange-50 py-12 px-2 md:px-4">
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={fadeIn}
          className="max-w-4xl mx-auto text-center"
        >
          <span className="text-primary font-bold tracking-widest uppercase text-sm">Empowering Local Commerce</span>
          <h1 className="text-4xl md:text-6xl font-extrabold mt-2 mb-4 bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-red-500">
            Welcome to Bazarica
          </h1>
          <p className="text-sm md:text-md text-gray-600 leading-relaxed">
            The Future of Online Shopping in Bangladesh. We’re not just a marketplace; 
            we’re a bridge between trust and innovation.
          </p>
        </motion.div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-15">
        
        {/* --- Story & Mission Grid --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center mb-32">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
          >
            <h2 className="text-3xl font-bold mb-6 border-l-4 border-red-500 pl-4">Our Story</h2>
            <p className="text-gray-600 leading-relaxed text-lg mb-4">
              Every big journey starts with a small idea. Ours began with a simple question — 
              <span className="text-primary font-medium italic leading-relaxed">
  <FaQuoteLeft className="inline-block h-3 w-3 mb-2 mr-2 opacity-70" />
  Can online shopping be safe, simple, and joyful for everyone in Bangladesh?
  <FaQuoteRight className="inline-block h-3 w-3 mb-2 ml-2 opacity-70" />
</span>
            </p>
            <p className="text-gray-600 leading-relaxed text-lg">
              From that thought, <strong className="text-primary">Bazarica</strong> was born. We have built a platform where every product is verified, 
              and your favorite items are just a click away.
            </p>
          </motion.div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid grid-cols-1 gap-4"
          >
            <h2 className="text-3xl font-bold mb-2">Our Mission</h2>
            {[
              "Support 10,000+ local brands across Bangladesh",
              "Deliver 100% genuine products with transparency",
              "Ensuring lightning-fast and secure logistics",
              "Building lifelong relationships with our customers"
            ].map((item, index) => (
              <motion.div 
                key={index}
                variants={fadeIn}
                className="flex items-center gap-3 bg-white p-4 rounded-xl shadow-sm border border-gray-100"
              >
                <div className="h-2 w-2 rounded-full bg-primary " />
                <span className="text-gray-700 font-medium">{item}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* --- Vision Banner --- */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="bg-primary rounded-3xl p-12 text-center text-white mb-32 shadow-2xl shadow-red-200"
        >
          <h2 className="text-3xl font-bold mb-6">Our Vision</h2>
          <p className="text-white text-xl max-w-3xl mx-auto leading-relaxed italic">
            <FaQuoteLeft className="inline-block h-3 w-3 mb-2 mr-2 opacity-70" />To become Bangladesh’s most trusted online marketplace — where technology meets 
            emotion and every transaction builds a community.<FaQuoteRight className="inline-block h-3 w-3 mb-2 ml-2 opacity-70" />
          </p>
        </motion.div>

        {/* --- Why Choose Us (Features) --- */}
        <div className="mb-32">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4">Why People Love Bazarica</h2>
            <div className="h-1 w-20 bg-primary mx-auto rounded-full" />
          </motion.div>

          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            <FeatureCard 
              icon={<LucideShieldCheck className="w-8 h-8 text-blue-600" />} 
              title="Secure Payments" 
              desc="Bank-grade security for every transaction."
            />
            <FeatureCard 
              icon={<LucideShoppingBag className="w-8 h-8 text-green-600" />} 
              title="Verified Sellers" 
              desc="Quality check for every vendor on our platform."
            />
            <FeatureCard 
              icon={<LucideSmile className="w-8 h-8 text-pink-600" />} 
              title="Happy Customers" 
              desc="24/7 dedicated support for your satisfaction."
            />
            <FeatureCard 
              icon={<LucideTruck className="w-8 h-8 text-orange-600" />} 
              title="Express Delivery" 
              desc="Fastest logistics network across 64 districts."
            />
            <FeatureCard 
              icon={<LucideHeart className="w-8 h-8 text-red-600" />} 
              title="Favorite Feature" 
              desc="Save what you love and buy whenever you want."
            />
            <FeatureCard 
              icon={<LucideUsers className="w-8 h-8 text-purple-600" />} 
              title="Community Driven" 
              desc="Growing together with local artisans."
            />
          </motion.div>
        </div>

        {/* --- Call to Action --- */}
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeIn}
          className="text-center py-10"
        >
          <p className="text-gray-500 text-sm tracking-[0.2em] uppercase mb-4">Established 2026</p>
          <h3 className="text-2xl font-bold text-gray-800 mb-8">Bazarica — Shop Smart, Live Better.</h3>
          
         <Link 
  href="/products" 
  className="inline-block bg-primary hover:bg-red-600 text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg hover:shadow-red-200"
>
  Start Shopping
</Link>
        </motion.div>

      </div>
    </section>
  );
};

const FeatureCard = ({ icon, title, desc }) => (
  <motion.div 
    variants={{
      hidden: { opacity: 0, y: 20 },
      visible: { opacity: 1, y: 0 }
    }}
    whileHover={{ y: -10 }}
    className="group p-8 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300"
  >
    <div className="mb-4 bg-gray-50 w-16 h-16 flex items-center justify-center rounded-2xl group-hover:bg-blue-50 transition-colors">
      {icon}
    </div>
    <h3 className="text-xl font-bold mb-2 text-gray-800">{title}</h3>
    <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
  </motion.div>
);

export default AboutPage;