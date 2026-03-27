// src/pages/About.tsx
import { Link } from "react-router-dom";
import {
  FiUsers,
  FiPhone,
  FiClock,
  FiMapPin,
  FiRefreshCw,
} from "react-icons/fi";
import {
  FaWhatsapp,
  FaInstagram,
  FaFacebook,
  FaSquareXTwitter,
} from "react-icons/fa6";
import { useSettings } from "../hooks/useSettings";

export default function About() {
  const { storeSettings, homeSettings } = useSettings();
  
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary-700 via-primary-800 to-primary-900 text-white py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 -left-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 -right-10 w-72 h-72 bg-primary-400 rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-block bg-primary-500/30 backdrop-blur-md px-4 py-1.5 rounded-full text-sm font-bold tracking-widest uppercase mb-6 border border-white/20">
            Ghana's No.1 Original Store
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-serif font-black mb-6 leading-tight">
            About {storeSettings?.storeName || "Sardius Couture"}
          </h1>
        </div>
      </div>

      {/* Social Media Bar */}
      <div className="bg-primary-50 border-y border-primary-100 py-6">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap justify-center items-center gap-6 sm:gap-12">
          <a
            href={storeSettings?.whatsappNumber ? `https://wa.me/${storeSettings.whatsappNumber.replace(/\D/g, '')}` : "https://wa.me/447951557569"}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-2 text-gray-700 hover:text-[#25D366] transition-colors group"
          >
            <FaWhatsapp className="w-8 h-8 group-hover:scale-110 transition-transform" />
            <span className="font-bold text-sm hidden sm:inline">WhatsApp</span>
          </a>
          <a
            href={storeSettings?.instagramUrl || "https://instagram.com/sardius_couture"}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-2 text-gray-700 hover:text-[#E4405F] transition-colors group"
          >
            <FaInstagram className="w-8 h-8 group-hover:scale-110 transition-transform" />
            <span className="font-bold text-sm hidden sm:inline">
              Instagram
            </span>
          </a>
          <a
            href={storeSettings?.facebookUrl || "#"}
            className="flex items-center space-x-2 text-gray-700 hover:text-[#1877F2] transition-colors group"
          >
            <FaFacebook className="w-8 h-8 group-hover:scale-110 transition-transform" />
            <span className="font-bold text-sm hidden sm:inline">Facebook</span>
          </a>
          <a
            href={storeSettings?.twitterUrl || "#"}
            className="flex items-center space-x-2 text-gray-700 hover:text-black transition-colors group"
          >
            <FaSquareXTwitter className="w-8 h-8 group-hover:scale-110 transition-transform" />
            <span className="font-bold text-sm hidden sm:inline">
              Twitter X
            </span>
          </a>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        {/* Our Story / Who We Are */}
        <div className="max-w-4xl mx-auto mb-24">
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-gray-900 mb-8 border-l-4 border-primary-600 pl-6">
            Our Story & Originality
          </h2>
          <div className="space-y-6 text-gray-700 text-lg leading-relaxed">
            <p className="font-medium text-gray-900 text-xl">
              Located in the heart of Osu, Accra, we specialize in authentic,
              high quality trendy clothing, heels, sandals, flats, dresses, and
              accessories ensuring every piece is original and never
              counterfeit.
            </p>
            <p>
              Since our opening, we've built a loyal community by curating the
              latest styles that empower women to express their confidence and
              unique personality. Our commitment to quality means we source only
              genuine items, offering fresh arrivals regularly so you always
              find something new and exciting.
            </p>
            <p>
              We're more than just a store we're your go to destination for
              elevating everyday looks and special occasions with stylish,
              reliable fashion. Whether you're browsing in store near Trust
              Mother & Child Hospital / VRA Clinic or connecting with us online,
              we're here to help you slay with confidence.
            </p>
          </div>
        </div>

        {/* Heritage Section (Newly Added) */}
        <div className="bg-primary-50/50 rounded-[2.5rem] p-8 sm:p-12 lg:p-16 mb-24 text-center">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-primary-800 mb-6 tracking-wide">
              Our Heritage: Crafted with Purpose
            </h2>
            <div className="space-y-6 text-gray-700 text-lg sm:text-xl leading-relaxed italic">
              <p>
                {homeSettings?.story_text || "At Sardius Couture, we believe that enduring style is found in simplicity and genuine authenticity. Every piece we curate is thoughtfully chosen to become a timeless staple in your wardrobe, designed to transcend fleeting trends and seasonal shifts."}
              </p>
              <p className="not-italic font-medium text-gray-900">
                {homeSettings?.story_secondary_text || "We are deeply committed to ethical standards and genuine sourcing, ensuring that every item reflects our dedication to excellence and care. Founded on the principle that premium fashion should be accessible to every woman, we never compromise on the quality that defines our heritage."}
              </p>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12 pt-12 border-t border-primary-200/30">
              <div className="text-center">
                <p className="text-3xl sm:text-4xl font-light text-primary-700 mb-2">
                  {homeSettings?.stats?.customers || "500+"}
                </p>
                <p className="text-xs sm:text-sm text-gray-600 uppercase tracking-widest font-semibold">
                  Happy Customers
                </p>
              </div>
              <div className="text-center">
                <p className="text-3xl sm:text-4xl font-light text-primary-700 mb-2">
                  {homeSettings?.stats?.products_sold || "1000+"}
                </p>
                <p className="text-xs sm:text-sm text-gray-600 uppercase tracking-widest font-semibold">
                  Products Sold
                </p>
              </div>
              <div className="text-center">
                <p className="text-3xl sm:text-4xl font-light text-primary-700 mb-2">
                  {homeSettings?.stats?.rating || "4.9★"}
                </p>
                <p className="text-xs sm:text-sm text-gray-600 uppercase tracking-widest font-semibold">
                  Average Rating
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* What Sets Us Apart - The Values */}
        <div className="mb-24">
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-gray-900 text-center mb-16">
            What Sets Us Apart
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
              <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mb-6">
                <FiRefreshCw className="w-8 h-8 text-primary-700" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Exchange Policy
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {storeSettings?.exchangePolicy || "Hassle free exchanges within 24 hours your satisfaction always comes first in everything we do."}
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
              <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mb-6">
                <FiUsers className="w-8 h-8 text-primary-700" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Customer First Service
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Friendly, personalized shopping in a vibrant, well organized
                space designed for your comfort.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
              <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mb-6">
                <FiClock className="w-8 h-8 text-primary-700" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Convenience
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {storeSettings?.storeHours || "Open Monday to Saturday, 9 AM to 8 PM. Easy access via Uber, Bolt, or professional delivery to your doorstep."}
              </p>
            </div>
          </div>
        </div>

        {/* Visit & Contact Section */}
        <div className="bg-primary-900 rounded-[2.5rem] p-8 sm:p-12 lg:p-20 relative overflow-hidden text-center text-white">
          <div className="absolute top-0 right-0 p-12 opacity-10">
            <FiMapPin className="w-64 h-64" />
          </div>
          <div className="relative z-10 max-w-4xl mx-auto">
            <h2 className="text-3xl sm:text-5xl font-serif font-black mb-8 leading-tight text-white">
              Visit Us Today in Osu
            </h2>
            <p className="text-xl sm:text-2xl opacity-90 mb-12 font-medium text-white">
              Search “{storeSettings?.storeName || "Sardius Couture"}” on Google Maps conveniently located near
              Trust Mother & Child Hospital / VRA Clinic.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16 px-4 sm:px-0">
              <div className="flex flex-col items-center p-6 bg-white/10 rounded-2xl backdrop-blur-sm">
                <FiPhone className="w-8 h-8 mb-4 text-primary-100" />
                <p className="text-sm font-bold uppercase tracking-wider mb-2">
                  Call Us
                </p>
                <a
                  href={`tel:${storeSettings?.supportPhone?.replace(/\D/g, '') || "0558737382"}`}
                  className="text-lg font-black hover:text-primary-100"
                >
                  {storeSettings?.supportPhone || "055 873 7382"}
                </a>
              </div>
              <div className="flex flex-col items-center p-6 bg-white/10 rounded-2xl backdrop-blur-sm">
                <FaWhatsapp className="w-8 h-8 mb-4 text-primary-100" />
                <p className="text-sm font-bold uppercase tracking-wider mb-2">
                  WhatsApp Hub
                </p>
                <a
                  href={storeSettings?.whatsappNumber ? `https://wa.me/${storeSettings.whatsappNumber.replace(/\D/g, '')}` : "https://wa.me/447951557569"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-black hover:text-primary-100"
                >
                  {storeSettings?.whatsappNumber || "+44 7951 557569"}
                </a>
              </div>
              <div className="flex flex-col items-center p-6 bg-white/10 rounded-2xl backdrop-blur-sm sm:col-span-2 lg:col-span-1">
                <FiClock className="w-8 h-8 mb-4 text-primary-100" />
                <p className="text-sm font-bold uppercase tracking-wider mb-2">
                  Store Hours
                </p>
                <div className="text-lg font-black whitespace-pre-line">
                  {storeSettings?.storeHours || "Mon to Sat: 9 AM to 8 PM"}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Link
                to="/shop"
                className="px-10 py-5 bg-white text-primary-800 rounded-2xl hover:bg-primary-50 transition-all font-bold text-lg shadow-xl hover:scale-105 active:scale-95"
              >
                Shop Our Collection
              </Link>
              <a
                href={storeSettings?.instagramUrl || "https://instagram.com/sardius_couture"}
                target="_blank"
                rel="noopener noreferrer"
                className="px-10 py-5 bg-primary-700 text-white rounded-2xl hover:bg-primary-600 transition-all font-bold text-lg border-2 border-white/20 shadow-xl hover:scale-105 active:scale-95 flex items-center justify-center space-x-2"
              >
                <FaInstagram className="w-6 h-6" />
                <span>Follow the Drops</span>
              </a>
            </div>
          </div>
        </div>

        {/* Stats Section Placeholder (Removed or Keep with Real Numbers?) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-20">
          {[
            { number: "100%", label: "Original Brand Guarantee" },
            { number: "24h", label: "Exchange Window" },
            { number: "15k+", label: "Community Members" },
            { number: "Live", label: "Fresh Weekly Arrivals" },
          ].map((stat, index) => (
            <div
              key={index}
              className="bg-white border border-gray-100 rounded-2xl p-8 text-center shadow-sm"
            >
              <div className="text-3xl font-black text-primary-700 mb-2">
                {stat.number}
              </div>
              <div className="text-sm font-bold uppercase tracking-tighter text-gray-500">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
