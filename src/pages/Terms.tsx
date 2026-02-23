// src/pages/Terms.tsx
import { Link } from "react-router-dom";
import {
  FiArrowLeft,
  FiFileText,
  FiCheckCircle,
  FiCreditCard,
  FiPackage,
  FiAlertTriangle,
  FiMail,
} from "react-icons/fi";

export default function Terms() {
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
            <FiFileText className="h-7 w-7 text-indigo-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-gray-800">
            Terms & Conditions
          </h1>
        </div>
        <p className="text-gray-600 text-lg">
          Please read these terms carefully before using our store.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-6 space-y-8">
        <section>
          <h2 className="text-2xl font-semibold mb-3 flex items-center gap-2">
            <FiCheckCircle className="text-indigo-600" />
            Acceptance of Terms
          </h2>
          <p className="text-gray-700">
            By accessing or using our services, you agree to these terms and our
            policies. If you do not agree, please do not use the site.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 flex items-center gap-2">
            <FiCreditCard className="text-indigo-600" />
            Orders & Payments
          </h2>
          <p className="text-gray-700">
            All purchases are subject to availability and confirmation. Prices
            and promotions may change without notice. Payments are processed by
            secure providers.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 flex items-center gap-2">
            <FiPackage className="text-indigo-600" />
            Shipping & Returns
          </h2>
          <p className="text-gray-700">
            Shipping timelines and return eligibility are described in our
            Shipping and Return policies.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 flex items-center gap-2">
            <FiAlertTriangle className="text-indigo-600" />
            Prohibited Use
          </h2>
          <p className="text-gray-700">
            You may not misuse the site or attempt to access non-public areas,
            interfere with services, or violate applicable laws.
          </p>
        </section>
      </div>

      <div className="mt-8 bg-linear-to-r from-indigo-50 to-amber-50 border border-indigo-100 rounded-xl p-6 flex items-start gap-3">
        <FiMail className="h-6 w-6 text-indigo-600 shrink-0 mt-1" />
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-1">
            Questions about these terms?
          </h3>
          <p className="text-sm text-gray-700">
            Email us at legal@nafisapparel.me for clarification.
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
