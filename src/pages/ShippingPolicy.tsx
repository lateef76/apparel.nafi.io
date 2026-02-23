// src/pages/ShippingPolicy.tsx
import { Link } from "react-router-dom";
import {
  FiArrowLeft,
  FiTruck,
  FiClock,
  FiGlobe,
  FiPackage,
  FiMapPin,
  FiAlertCircle,
  FiMail,
} from "react-icons/fi";

export default function ShippingPolicy() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          to="/shop"
          className="inline-flex items-center text-sm text-gray-600 hover:text-indigo-600 mb-4 transition-colors"
        >
          <FiArrowLeft className="mr-1" />
          Back to Shop
        </Link>
        <div className="flex items-center space-x-3 mb-3">
          <div className="bg-indigo-100 rounded-full p-3">
            <FiTruck className="h-7 w-7 text-indigo-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-gray-800">
            Shipping & Delivery
          </h1>
        </div>
        <p className="text-gray-600 text-lg">
          Clear timelines, transparent costs, and tracking on every order.
        </p>
      </div>

      {/* Quick Highlights */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border rounded-lg p-4 text-center">
          <FiClock className="h-8 w-8 text-indigo-600 mx-auto mb-2" />
          <h3 className="font-semibold mb-1">Same-Day Processing</h3>
          <p className="text-sm text-gray-600">
            Orders placed by 2pm ship today
          </p>
        </div>
        <div className="bg-white border rounded-lg p-4 text-center">
          <FiPackage className="h-8 w-8 text-indigo-600 mx-auto mb-2" />
          <h3 className="font-semibold mb-1">Tracked Shipping</h3>
          <p className="text-sm text-gray-600">
            Real-time updates for every order
          </p>
        </div>
        <div className="bg-white border rounded-lg p-4 text-center">
          <FiGlobe className="h-8 w-8 text-indigo-600 mx-auto mb-2" />
          <h3 className="font-semibold mb-1">International</h3>
          <p className="text-sm text-gray-600">Delivering to 50+ countries</p>
        </div>
      </div>

      {/* Policy Sections */}
      <div className="bg-white rounded-xl shadow-sm border p-6 space-y-8">
        <section>
          <h2 className="text-2xl font-semibold mb-3 flex items-center gap-2">
            <FiTruck className="text-indigo-600" />
            Shipping Options
          </h2>
          <ul className="space-y-2 text-gray-700">
            <li>Standard: 5-7 business days</li>
            <li>Express: 2-3 business days</li>
            <li>Overnight: 1 business day (order by 2pm)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 flex items-center gap-2">
            <FiClock className="text-indigo-600" />
            Processing Times
          </h2>
          <p className="text-gray-700">
            Orders are processed Monday to Friday. Most orders ship within 24
            hours. During peak seasons, processing may take up to 48 hours.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 flex items-center gap-2">
            <FiMapPin className="text-indigo-600" />
            Delivery Coverage
          </h2>
          <p className="text-gray-700">
            We ship nationwide and to over 50 countries. International delivery
            timelines vary by destination and customs processing.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 flex items-center gap-2">
            <FiPackage className="text-indigo-600" />
            Tracking & Updates
          </h2>
          <p className="text-gray-700">
            You will receive a tracking link by email once your order ships.
            Track your package anytime from your account or the carrier site.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 flex items-center gap-2">
            <FiAlertCircle className="text-indigo-600" />
            Delays & Exceptions
          </h2>
          <p className="text-gray-700">
            Delivery delays can occur due to weather, carrier issues, or customs
            checks. If your package is delayed beyond 10 business days, contact
            us for assistance.
          </p>
        </section>
      </div>

      {/* Contact CTA */}
      <div className="mt-8 bg-linear-to-r from-indigo-50 to-amber-50 border border-indigo-100 rounded-xl p-6 flex items-start gap-3">
        <FiMail className="h-6 w-6 text-indigo-600 shrink-0 mt-1" />
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-1">
            Need help with shipping?
          </h3>
          <p className="text-sm text-gray-700">
            Email us at support@nafisapparel.me or visit the contact page for
            quick help.
          </p>
          <Link
            to="/contact"
            className="inline-flex mt-3 text-sm font-semibold text-indigo-700 hover:text-indigo-900"
          >
            Contact support
          </Link>
        </div>
      </div>
    </div>
  );
}
