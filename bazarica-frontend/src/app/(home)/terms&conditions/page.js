
"use client";
import React, { useState, useEffect } from "react";
import {
  LucideCheckCircle,
  LucideUser,
  LucideShield,
  LucideAlertTriangle,
  LucideGlobe,
  LucideScale,
  LucideChevronRight,
  LucideStar
} from "lucide-react";
import { FaQuoteLeft, FaQuoteRight } from "react-icons/fa6";

const TermsAndConditions = () => {
  const [activeSection, setActiveSection] = useState("eligibility");

  const sections = [
    { id: "eligibility", title: "1. Eligibility", icon: <LucideUser /> },
    { id: "security", title: "2. Account & Security", icon: <LucideCheckCircle /> },
    { id: "conduct", title: "3. Code of Conduct", icon: <LucideShield /> },
    { id: "privacy", title: "4. Intellectual Property", icon: <LucideGlobe /> },
    { id: "liability", title: "5. Limitation of Liability", icon: <LucideAlertTriangle /> },
    { id: "governing", title: "6. Governing Law", icon: <LucideScale /> },
  ];

  return (
    <div className="bg-gray-50 min-h-screen font-sans selection:bg-red-100 selection:text-red-600">
      {/* Hero Section */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-16 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-sm font-medium mb-4">
            <LucideShield className="w-4 h-4" />
            <span>Legal Center</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
            Terms & <span className="text-red-500">Conditions</span>
          </h1>
          <p className="text-gray-500 max-w-2xl mx-auto text-lg">
            Last updated: <span className="font-semibold text-gray-700">February 27, 2025</span>. 
            Please read these terms carefully before using Bazarica.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Sidebar Navigation */}
          <aside className="lg:w-1/4 sticky top-28 h-fit hidden lg:block">
            <nav className="space-y-1 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider px-4 mb-4">Table of Contents</p>
              {sections.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  onClick={() => setActiveSection(sec.id)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group ${
                    activeSection === sec.id 
                    ? "bg-red-50 text-red-600 font-semibold shadow-sm" 
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {React.cloneElement(sec.icon, { className: "w-5 h-5" })}
                    <span>{sec.title.split(". ")[1]}</span>
                  </div>
                  <LucideChevronRight className={`w-4 h-4 transition-transform ${activeSection === sec.id ? "rotate-90" : "opacity-0 group-hover:opacity-100"}`} />
                </a>
              ))}
            </nav>
          </aside>

          {/* Main Content */}
          <main className="lg:w-3/4">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 md:p-12 space-y-16">
              
              {/* Introduction */}
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Welcome to Bazarica</h2>
                <p className="text-gray-600 leading-relaxed text-lg mb-4">
                  Welcome to <strong>Bazarica</strong> – Bangladeshs trusted and smart online shopping platform. 
                  By accessing or using our website, you agree to be bound by these terms. We aim to provide 
                  a secure, transparent, and friendly e-commerce experience for everyone.
                </p>
                <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-r-xl">
                    <p className="text-red-700 text-sm italic font-medium">
                        Note: We have recently implemented a <strong>Favorite</strong>  functionality on our product pages to enhance your shopping experience!
                    </p>
                </div>
              </section>

              <hr className="border-gray-100" />

              {/* Dynamic Sections */}
              <SectionWrapper id="eligibility" icon={<LucideUser className="text-red-500" />} title="1. Eligibility">
                <p className="text-gray-600 mb-4">To ensure a safe community, we have the following requirements:</p>
                <ul className="grid gap-3">
                  <ListItem text="Users must be 18 years or older to create an account and shop." />
                  <ListItem text="You must have the legal capacity to enter into binding agreements." />
                  <ListItem text="Unauthorized or minor accounts are subject to immediate suspension." />
                </ul>
              </SectionWrapper>

              <SectionWrapper id="security" icon={<LucideCheckCircle className="text-red-500" />} title="2. Account & Security">
                <p className="text-gray-600 mb-4">Your security is our priority, but it is a shared responsibility:</p>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-5 border border-gray-100 rounded-2xl hover:border-red-200 transition-colors">
                    <h4 className="font-bold mb-2 flex items-center gap-2 italic text-red-600">Accuracy</h4>
                    <p className="text-sm text-gray-500">Provide truthful information. Misleading data may lead to order cancellation.</p>
                  </div>
                  <div className="p-5 border border-gray-100 rounded-2xl hover:border-red-200 transition-colors">
                    <h4 className="font-bold mb-2 flex items-center gap-2 italic text-red-600">Confidentiality</h4>
                    <p className="text-sm text-gray-500">You are responsible for all activities occurring under your account and password.</p>
                  </div>
                </div>
              </SectionWrapper>

              <SectionWrapper id="conduct" icon={<LucideShield className="text-red-500" />} title="3. Code of Conduct">
                <p className="text-gray-600 mb-4 text-lg font-medium italic">Strictly prohibited behaviors include:</p>
                <ul className="space-y-3">
                  <ListItem text="Spamming, fake reviews, and any form of abusive behavior." />
                  <ListItem text="Attempting to breach our platform's security or scraping data." />
                  <ListItem text="Acting in bad faith during transactions or disputes." />
                </ul>
              </SectionWrapper>

              <SectionWrapper id="privacy" icon={<LucideGlobe className="text-red-500" />} title="4. Intellectual Property & Privacy">
                <div className="space-y-4 text-gray-600 leading-relaxed">
                  <p>
                    All content on Bazarica, including <span className="bg-red-50 text-red-600 px-1 rounded">logos, images, text, and code</span>, 
                    is the exclusive property of Bazarica. Unauthorized use is strictly prohibited.
                  </p>
                  <p>
                    Your privacy matters. We use your personal data only for providing and improving our services. 
                    <strong> We never sell your data to third parties.</strong>
                  </p>
                </div>
              </SectionWrapper>

              <SectionWrapper id="liability" icon={<LucideAlertTriangle className="text-red-500" />} title="5. Limitation of Liability">
                <p className="text-gray-600 leading-relaxed">
                  Bazarica acts as a marketplace. While we strive for perfection, we are not liable for:
                </p>
                <div className="mt-4 p-6 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                  <ul className="grid gap-2 text-sm text-gray-500">
                    <li className="flex gap-2"><span>•</span> Delivery delays caused by third-party logistics.</li>
                    <li className="flex gap-2"><span>•</span> Issues arising from third-party vendor product quality.</li>
                    <li className="flex gap-2"><span>•</span> Indirect or incidental damages from platform usage.</li>
                  </ul>
                </div>
              </SectionWrapper>

              <SectionWrapper id="governing" icon={<LucideScale className="text-red-500" />} title="6. Governing Law & Changes">
                <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-6 text-white shadow-lg">
                  <p className="font-medium mb-3">Legal Jurisdiction:</p>
                  <p className="opacity-90 text-sm leading-relaxed mb-4">
                    This platform is governed by the laws of the Peoples Republic of Bangladesh. 
                    All disputes will be exclusively handled in the courts of Dhaka.
                  </p>
                  <div className="h-px bg-white/20 w-full mb-4" />
                  <p className="text-xs opacity-75 italic">
                    * Bazarica reserves the right to update these terms at any time without prior notice.
                  </p>
                </div>
              </SectionWrapper>

              {/* Footer Quote */}
              <section className="pt-10 text-center">
                <div className="inline-block p-1 bg-gray-100 rounded-full mb-6">
                    <div className="bg-white px-4 py-2 rounded-full shadow-sm">
                        <LucideStar className="w-5 h-5 text-yellow-400 inline mr-2 fill-current" />
                        <span className="text-sm font-bold text-gray-700">Trusted by thousands across BD</span>
                    </div>
                </div>
                <p className="text-gray-400 italic text-sm">
                  <FaQuoteLeft className="inline-block h-3 w-3 mb-2 mr-2 opacity-70" />Bazarica — We do not just deliver products, we deliver trust, transparency, and care.<FaQuoteRight className="inline-block h-3 w-3 mb-2 ml-2 opacity-70" />
                </p>
              </section>

            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

/* Reusable Components for Clean Code */
const SectionWrapper = ({ id, icon, title, children }) => (
  <section id={id} className="scroll-mt-24">
    <div className="flex items-center gap-3 mb-6">
      <div className="p-2 bg-red-50 rounded-lg">
        {React.cloneElement(icon, { className: "w-6 h-6" })}
      </div>
      <h3 className="text-2xl font-bold text-gray-900">{title}</h3>
    </div>
    <div className="pl-0 md:pl-11">{children}</div>
  </section>
);

const ListItem = ({ text }) => (
  <li className="flex items-start gap-3 text-gray-600">
    <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
    <span className="leading-tight">{text}</span>
  </li>
);

export default TermsAndConditions;