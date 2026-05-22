import React from "react";
import {
  LucideLock,
  LucideEye,
  LucideAlertTriangle,
  LucideShieldCheck,
  LucideUserCheck,
  LucideCookie,
  LucideMail,
  LucidePhone,
  LucideArrowUpRight,
  LucideFingerprint
} from "lucide-react";
import { FaQuoteLeft, FaQuoteRight } from "react-icons/fa6";

const PrivacyPolicy = () => {
  return (
    <div className=" min-h-screen font-sans selection:bg-red-100 selection:text-red-600">
      {/* Premium Hero Header */}
      <div className="relative bg-white border-b border-gray-100 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(#fee2e2_1px,transparent_1px)] [background-size:20px_20px] opacity-30"></div>
        <div className="max-w-6xl mx-auto px-4 py-17 relative z-10 text-center">
          <div className="flex justify-center mb-6">
            <div className="p-3 bg-red-50 rounded-2xl shadow-inner group transition-all duration-500 hover:bg-red-500">
              <LucideShieldCheck className="w-10 h-10 text-red-500 group-hover:text-white transition-colors" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight">
            Privacy <span className="text-red-500">Policy</span>
          </h1>
          <p className="text-gray-500 text-lg md:text-xl font-medium">
            Your data security is our <span className="text-gray-900 underline decoration-red-500 underline-offset-4">Top Priority</span>.
          </p>
          <div className="mt-8 inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full text-xs font-bold text-gray-600 uppercase tracking-widest">
            <LucideFingerprint className="w-4 h-4" />
            Effective: February 27, 2025
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 py-16">
        {/* Intro Message */}
        <div className="mb-20">
          <p className="text-gray-600 text-xl leading-relaxed text-center max-w-3xl mx-auto">
            At <strong className="text-gray-900">Bazarica</strong>, we do not just sell products; we build trust. 
            This policy outlines how we handle your digital footprint with the highest standards of integrity.
          </p>
        </div>

        {/* Data Collection Cards */}
        <section className="mb-20">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-8 w-1.5 bg-red-500 rounded-full"></div>
            <h2 className="text-2xl font-bold text-gray-900 uppercase tracking-tight">1. Data We Collect</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <DataCard 
              icon={<LucideUserCheck className="text-red-500" />}
              title="Personal Identity"
              list={["Full Name", "Phone Number", "Email Address", "Shipping Address"]}
            />
            <DataCard 
              icon={<LucideLock className="text-red-500" />}
              title="Transaction Info"
              list={["Payment Method Details", "Order History", "Refund Records"]}
            />
            <DataCard 
              icon={<LucideEye className="text-red-500" />}
              title="Digital Footprint"
              list={["IP Address", "Device Type", "Browser Details", "Session Time"]}
            />
            <DataCard 
              icon={<LucideCookie className="text-red-500" />}
              title="Preference Data"
              list={["Wishlist items", "Favorite Products", "Search History"]}
            />
          </div>
        </section>

        {/* Informational Sections */}
        <div className="space-y-12">
          <Section icon={<LucideShieldCheck className="text-green-600" />} title="2. Purpose of Collection">
            <div className="grid md:grid-cols-2 gap-6 text-gray-600 leading-relaxed">
              <p>We use your data to facilitate seamless deliveries, personalized shopping experiences, and real-time order tracking.</p>
              <p>Your information also helps us in fraud prevention, customer support, and complying with the laws of Bangladesh.</p>
            </div>
          </Section>

          <Section icon={<LucideLock className="text-purple-600" />} title="3. Robust Data Security">
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                <LucideLock size={80} />
              </div>
              <p className="text-gray-600 relative z-10 italic">
                <FaQuoteLeft className="inline-block h-3 w-3 mb-2 mr-2 opacity-70" />We utilize industry-standard 256-bit AES encryption. Your payment data is tokenized and never stored directly on our servers, ensuring your bank/wallet details remain impenetrable.<FaQuoteRight className="inline-block h-3 w-3 mb-2 ml-2 opacity-70" />
              </p>
            </div>
          </Section>

          <Section icon={<LucideUserCheck className="text-indigo-600" />} title="4. Empowerment & Your Rights">
            <div className="flex flex-col md:flex-row gap-8">
              <ul className="flex-1 space-y-4">
                <ListItem text="Right to access and update your personal profile." />
                <ListItem text="Right to request account deletion and data erasure." />
                <ListItem text="Right to opt-out of marketing communications instantly." />
              </ul>
              <div className="md:w-1/3 bg-indigo-50 p-6 rounded-2xl flex flex-col justify-center">
                <p className="text-xs font-bold text-indigo-400 uppercase mb-2 tracking-tighter text-center">Data Control</p>
                <p className="text-indigo-800 text-sm font-medium text-center">Manage all your privacy settings directly from your account dashboard.</p>
              </div>
            </div>
          </Section>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="p-8 rounded-3xl bg-yellow-50/50 border border-yellow-100">
               <div className="flex items-center gap-3 mb-4 text-yellow-700 font-bold">
                 <LucideCookie /> <h3>Cookies Policy</h3>
               </div>
               <p className="text-sm text-yellow-800/70">We use cookies to remember your login and <strong>favorite</strong> product choices. You can manage these via your browser settings.</p>
            </div>
            <div className="p-8 rounded-3xl bg-red-50/50 border border-red-100">
               <div className="flex items-center gap-3 mb-4 text-red-700 font-bold">
                 <LucideAlertTriangle /> <h3>Minors Protection</h3>
               </div>
               <p className="text-sm text-red-800/70">Bazarica does not intentionally collect data from users under 18. Parents may request data removal if a minor creates an account.</p>
            </div>
          </div>
        </div>

        {/* Contact Support Section */}
        <section className="mt-18  border-t border-gray-100">
          <div className="bg-gray-900 rounded-[2.5rem] p-10 md:p-16 text-white relative overflow-hidden">
            <div className="absolute -bottom-10 -right-10 opacity-10">
               <LucideMail size={200} />
            </div>
            <div className="relative z-10 flex flex-col items-center text-center">
              <h2 className="text-3xl font-bold mb-6">Have Questions About Your Data?</h2>
              <p className="text-gray-400 mb-10 max-w-xl">Our Data Protection Office is here to help. Reach out to us for any privacy-related queries.</p>
              
              <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                <a href="mailto:support@bazarica.com" className="flex items-center justify-center gap-3 bg-red-500 hover:bg-red-600 text-white px-8 py-4 rounded-2xl font-bold transition-all transform hover:-translate-y-1">
                  <LucideMail className="w-5 h-5" /> info@bazaricabd.com
                </a>
                <a href="tel:+8801328635409" className="flex items-center justify-center gap-3 bg-white/10 hover:bg-white/20 text-white px-8 py-4 rounded-2xl font-bold backdrop-blur-md transition-all">
                  <LucidePhone className="w-5 h-5" /> +8801328635409
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Final Tagline */}
        <footer className="mt-16 text-center">
            <p className="text-gray-400 text-sm font-medium italic mb-2 tracking-widest uppercase">Bazarica</p>
            <p className="text-gray-500 text-sm flex items-center justify-center gap-1 font-semibold">
               Smart Shopping <span className="w-1 h-1 bg-gray-300 rounded-full"></span> Secure Future
            </p>
        </footer>
      </main>
    </div>
  );
};

/* --- Sub-Components --- */

const DataCard = ({ icon, title, list }) => (
  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
    <div className="p-3 bg-gray-50 rounded-xl w-fit mb-4 group-hover:bg-red-50 transition-colors">
      {React.cloneElement(icon, { size: 22 })}
    </div>
    <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
      {title} <LucideArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
    </h4>
    <ul className="space-y-2">
      {list.map((item, idx) => (
        <li key={idx} className="text-xs text-gray-500 flex items-center gap-2 font-medium">
          <span className="w-1 h-1 bg-red-400 rounded-full"></span> {item}
        </li>
      ))}
    </ul>
  </div>
);

const Section = ({ icon, title, children }) => (
  <div className="scroll-mt-24">
    <div className="flex items-center gap-3 mb-6">
      <div className="p-2.5 bg-white shadow-sm border border-gray-100 rounded-xl">
        {React.cloneElement(icon, { size: 24 })}
      </div>
      <h3 className="text-2xl font-bold text-gray-800 tracking-tight">{title}</h3>
    </div>
    <div className="pl-0 md:pl-14">{children}</div>
  </div>
);

const ListItem = ({ text }) => (
  <li className="flex items-start gap-4 text-gray-600">
    <div className="mt-1.5 w-5 h-5 rounded-full bg-red-50 flex items-center justify-center shrink-0 border border-red-100">
      <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
    </div>
    <span className="font-medium">{text}</span>
  </li>
);

export default PrivacyPolicy;