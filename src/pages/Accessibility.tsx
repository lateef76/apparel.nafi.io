// src/pages/Accessibility.tsx
import { Link } from "react-router-dom";
import {
  FiArrowLeft,
  FiEye,
  FiCheckCircle,
  FiMonitor,
  FiMessageCircle,
  FiMail,
} from "react-icons/fi";

export default function Accessibility() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <Link
          to="/shop"
          className="inline-flex items-center text-sm text-gray-600 hover:text-primary-600 mb-4 transition-colors"
        >
          <FiArrowLeft className="mr-1" />
          Back to Shop
        </Link>
        <div className="flex items-center space-x-3 mb-3">
          <div className="bg-primary-100 rounded-full p-3">
            <FiEye className="h-7 w-7 text-primary-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-gray-800">
            Accessibility Statement
          </h1>
        </div>
        <p className="text-gray-600 text-lg">
          We are committed to making our store accessible for everyone.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-6 space-y-8">
        <section>
          <h2 className="text-2xl font-semibold mb-3 flex items-center gap-2">
            <FiCheckCircle className="text-primary-600" />
            Our Commitment
          </h2>
          <p className="text-gray-700">
            We aim to meet WCAG 2.1 AA standards and continuously improve the
            shopping experience for users of all abilities.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 flex items-center gap-2">
            <FiMonitor className="text-primary-600" />
            Accessibility Features
          </h2>
          <ul className="space-y-2 text-gray-700">
            <li>Keyboard navigation and focus indicators</li>
            <li>Text contrast and readable typography</li>
            <li>Responsive layouts for all device sizes</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 flex items-center gap-2">
            <FiMessageCircle className="text-primary-600" />
            Feedback
          </h2>
          <p className="text-gray-700">
            If you encounter any accessibility barriers, please let us know so
            we can address them.
          </p>
        </section>
      </div>

      <div className="mt-8 bg-gradient-to-r from-primary-50 to-primary-50 border border-primary-100 rounded-xl p-6 flex items-start gap-3">
        <FiMail className="h-6 w-6 text-primary-600 shrink-0 mt-1" />
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-1">
            Accessibility support
          </h3>
          <p className="text-sm text-gray-700">
            Email accessibility@nafisapparel.me for help or suggestions.
          </p>
          <Link
            to="/contact"
            className="inline-flex mt-3 text-sm font-semibold text-primary-700 hover:text-primary-900"
          >
            Contact support
          </Link>
        </div>
      </div>
    </div>
  );
}
