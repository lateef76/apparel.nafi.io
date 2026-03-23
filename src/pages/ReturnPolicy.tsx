// src/pages/ReturnPolicy.jsx
import { Link } from "react-router-dom";
import {
  FiArrowLeft,
  FiPackage,
  FiRefreshCw,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiMail,
  FiShield,
} from "react-icons/fi";

export default function ReturnPolicy() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          to="/shop"
          className="inline-flex items-center text-sm text-gray-600 hover:text-primary-600 mb-4 transition-colors"
        >
          <FiArrowLeft className="mr-1" />
          Back to Shop
        </Link>

        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-primary-100 rounded-full p-3">
            <FiRefreshCw className="h-8 w-8 text-primary-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-gray-800">
            Return & Exchange Policy
          </h1>
        </div>
        <p className="text-gray-600 text-lg">
          Shop with confidence - we've got you covered
        </p>
      </div>

      {/* Quick Summary */}
      <div className="bg-gradient-to-r from-primary-50 to-primary-100 border border-primary-200 rounded-xl p-6 mb-8">
        <div className="flex items-start space-x-3">
          <FiShield className="h-6 w-6 text-green-600 shrink-0 mt-1" />
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              30-Day Money Back Guarantee
            </h2>
            <p className="text-gray-700">
              Not satisfied? Return any item within 30 days for a full refund or
              exchange. No questions asked.
            </p>
          </div>
        </div>
      </div>

      {/* Key Points */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border rounded-lg p-4 text-center">
          <FiClock className="h-8 w-8 text-primary-600 mx-auto mb-2" />
          <h3 className="font-semibold mb-1">30-Day Returns</h3>
          <p className="text-sm text-gray-600">Free returns on all orders</p>
        </div>
        <div className="bg-white border rounded-lg p-4 text-center">
          <FiPackage className="h-8 w-8 text-primary-600 mx-auto mb-2" />
          <h3 className="font-semibold mb-1">Easy Process</h3>
          <p className="text-sm text-gray-600">Quick and simple steps</p>
        </div>
        <div className="bg-white border rounded-lg p-4 text-center">
          <FiRefreshCw className="h-8 w-8 text-primary-600 mx-auto mb-2" />
          <h3 className="font-semibold mb-1">Fast Refunds</h3>
          <p className="text-sm text-gray-600">Processed within 5-7 days</p>
        </div>
      </div>

      {/* Detailed Policy */}
      <div className="bg-white rounded-xl shadow-sm border p-6 space-y-8">
        {/* Return Eligibility */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 flex items-center space-x-2">
            <FiCheckCircle className="text-green-600" />
            <span>What Can Be Returned?</span>
          </h2>
          <div className="space-y-3 text-gray-700">
            <div className="flex items-start space-x-3">
              <FiCheckCircle className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
              <p>Items in original condition with tags attached</p>
            </div>
            <div className="flex items-start space-x-3">
              <FiCheckCircle className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
              <p>Unworn, unwashed, and undamaged merchandise</p>
            </div>
            <div className="flex items-start space-x-3">
              <FiCheckCircle className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
              <p>Items returned within 30 days of delivery</p>
            </div>
            <div className="flex items-start space-x-3">
              <FiCheckCircle className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
              <p>Products in original packaging (when applicable)</p>
            </div>
          </div>
        </section>

        {/* Non-Returnable Items */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 flex items-center space-x-2">
            <FiXCircle className="text-red-600" />
            <span>Non-Returnable Items</span>
          </h2>
          <div className="space-y-3 text-gray-700">
            <div className="flex items-start space-x-3">
              <FiXCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <p>
                Intimate apparel, swimwear, and earrings (for hygiene reasons)
              </p>
            </div>
            <div className="flex items-start space-x-3">
              <FiXCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <p>Items marked as "Final Sale"</p>
            </div>
            <div className="flex items-start space-x-3">
              <FiXCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <p>Gift cards and personalized items</p>
            </div>
            <div className="flex items-start space-x-3">
              <FiXCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <p>Items returned after 30 days</p>
            </div>
          </div>
        </section>

        {/* How to Return */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">How to Return</h2>
          <ol className="space-y-4">
            <li className="flex items-start space-x-4">
              <div className="bg-primary-100 rounded-full w-8 h-8 flex items-center justify-center shrink-0 font-bold text-primary-600">
                1
              </div>
              <div>
                <h3 className="font-semibold mb-1">Contact Us</h3>
                <p className="text-gray-700">
                  Email us at{" "}
                  <a
                    href="mailto:returns@nafisapparel.com"
                    className="text-primary-600 hover:underline"
                  >
                    returns@nafisapparel.com
                  </a>{" "}
                  with your order number and reason for return.
                </p>
              </div>
            </li>
            <li className="flex items-start space-x-4">
              <div className="bg-primary-100 rounded-full w-8 h-8 flex items-center justify-center shrink-0 font-bold text-primary-600">
                2
              </div>
              <div>
                <h3 className="font-semibold mb-1">Pack Your Return</h3>
                <p className="text-gray-700">
                  Place items in original packaging with all tags attached.
                  Include your order confirmation or receipt.
                </p>
              </div>
            </li>
            <li className="flex items-start space-x-4">
              <div className="bg-primary-100 rounded-full w-8 h-8 flex items-center justify-center shrink-0 font-bold text-primary-600">
                3
              </div>
              <div>
                <h3 className="font-semibold mb-1">Print Return Label</h3>
                <p className="text-gray-700">
                  We'll email you a prepaid return shipping label. Print and
                  attach it to your package.
                </p>
              </div>
            </li>
            <li className="flex items-start space-x-4">
              <div className="bg-primary-100 rounded-full w-8 h-8 flex items-center justify-center shrink-0 font-bold text-primary-600">
                4
              </div>
              <div>
                <h3 className="font-semibold mb-1">Ship It Back</h3>
                <p className="text-gray-700">
                  Drop off at any postal location. Track your return with the
                  provided tracking number.
                </p>
              </div>
            </li>
          </ol>
        </section>

        {/* Refund Timeline */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">Refund Processing</h2>
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <p className="text-gray-700">
              <span className="font-semibold">Processing time:</span> Once we
              receive your return, please allow 5-7 business days for inspection
              and processing.
            </p>
            <p className="text-gray-700">
              <span className="font-semibold">Refund method:</span> Refunds will
              be issued to your original payment method.
            </p>
            <p className="text-gray-700">
              <span className="font-semibold">Notification:</span> You'll
              receive an email confirmation once your refund has been processed.
            </p>
          </div>
        </section>

        {/* Exchanges */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">Exchanges</h2>
          <p className="text-gray-700 mb-3">
            Want a different size or color? We make exchanges easy!
          </p>
          <div className="bg-primary-50 border border-primary-100 rounded-lg p-4">
            <p className="text-gray-700">
              Follow the same return process and mention in your email that
              you'd like an exchange. We'll ship your replacement item as soon
              as we receive your return.
            </p>
          </div>
        </section>

        {/* Contact */}
        <section className="border-t pt-6">
          <h2 className="text-2xl font-semibold mb-4">Questions?</h2>
          <div className="flex items-center space-x-3 text-gray-700">
            <FiMail className="h-5 w-5 text-primary-600" />
            <p>
              Contact our customer service team at{" "}
              <a
                href="mailto:support@nafisapparel.com"
                className="text-primary-600 hover:underline font-medium"
              >
                support@nafisapparel.com
              </a>
            </p>
          </div>
        </section>
      </div>

      {/* CTA */}
      <div className="mt-8 text-center">
        <Link
          to="/contact"
          className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
        >
          Continue Shopping
          <FiArrowLeft className="ml-2 rotate-180" />
        </Link>
      </div>
    </div>
  );
}
