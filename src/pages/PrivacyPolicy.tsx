// src/pages/PrivacyPolicy.tsx
import { Link } from "react-router-dom";
import {
  FiArrowLeft,
  FiShield,
  FiDatabase,
  FiEye,
  FiLock,
  FiUsers,
  FiFileText,
  FiMail,
} from "react-icons/fi";

export default function PrivacyPolicy() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          to="/shop"
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-800 mb-4 transition-colors"
        >
          <FiArrowLeft className="mr-1" />
          Back to Shop
        </Link>
        <div className="flex items-center space-x-3 mb-3">
          <div className="bg-primary-100 rounded-full p-3">
            <FiShield className="h-7 w-7 text-primary-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-gray-800">
            Privacy Policy
          </h1>
        </div>
        <p className="text-gray-600 text-lg">
          Your privacy matters. Here is how we collect and protect your data.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-6 space-y-8">
        <section>
          <h2 className="text-2xl font-semibold mb-3 flex items-center gap-2">
            <FiDatabase className="text-primary-600" />
            Information We Collect
          </h2>
          <ul className="space-y-2 text-gray-700">
            <li>Contact details such as name, email, phone, and address.</li>
            <li>Order details, payment status, and delivery preferences.</li>
            <li>Account activity, wishlist, and browsing behavior.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 flex items-center gap-2">
            <FiEye className="text-primary-600" />
            How We Use Your Data
          </h2>
          <ul className="space-y-2 text-gray-700">
            <li>Process orders and deliver your purchases.</li>
            <li>Provide customer support and order updates.</li>
            <li>Improve site performance and product recommendations.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 flex items-center gap-2">
            <FiUsers className="text-primary-600" />
            Data Sharing
          </h2>
          <p className="text-gray-700">
            We only share information with trusted partners required to fulfill
            orders, process payments, or provide analytics. We never sell your
            data.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 flex items-center gap-2">
            <FiLock className="text-primary-600" />
            Security
          </h2>
          <p className="text-gray-700">
            We use encryption and secure infrastructure to protect your data.
            Access is restricted to authorized team members.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 flex items-center gap-2">
            <FiFileText className="text-primary-600" />
            Your Rights
          </h2>
          <p className="text-gray-700">
            You can request access, correction, or deletion of your data. You
            may also opt out of marketing communications at any time.
          </p>
        </section>
      </div>

      <div className="mt-8 bg-gradient-to-r from-primary-50 to-primary-50 border border-primary-100 rounded-xl p-6 flex items-start gap-3">
        <FiMail className="h-6 w-6 text-primary-600 shrink-0 mt-1" />
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-1">
            Privacy questions?
          </h3>
          <p className="text-sm text-gray-700">
            Email our privacy team at privacy@nafisapparel.me
          </p>
          <Link
            to="/contact"
            className="inline-flex mt-3 text-sm font-semibold text-primary-700 hover:text-primary-900"
          >
            Contact privacy support
          </Link>
        </div>
      </div>
    </div>
  );
}
