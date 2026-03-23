// src/pages/FAQ.tsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowLeft, FiMinus, FiPlus, FiHelpCircle } from "react-icons/fi";

const faqs = [
  {
    q: "How long does shipping take?",
    a: "Standard shipping takes 5-7 business days. Express shipping takes 2-3 business days.",
  },
  {
    q: "Do you offer international shipping?",
    a: "Yes, we ship to over 50 countries. International delivery times vary by destination.",
  },
  {
    q: "Can I return or exchange an item?",
    a: "Yes. Returns are accepted within 30 days of delivery. Items must be unused with tags.",
  },
  {
    q: "How do I track my order?",
    a: "A tracking link is sent to your email once your order ships. You can also check your account orders.",
  },
  {
    q: "What payment methods are accepted?",
    a: "We accept major credit cards and other secure payment methods available at checkout.",
  },
  {
    q: "How can I contact support?",
    a: "Email support@nafisapparel.me or use the Contact page for quick help.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <Link
          to="/shop"
          className="inline-flex items-center text-sm text-gray-600 hover:text-primary-600 mb-4 transition-colors"
        >
          <FiArrowLeft className="mr-1" />
          Back to Shop
        </Link>
        <div className="flex items-center mb-8">
          <div className="bg-primary-100 rounded-full p-3">
            <FiHelpCircle className="h-7 w-7 text-primary-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-gray-800">
            Frequently Asked Questions
          </h1>
        </div>
        <p className="text-gray-600 text-lg">
          Quick answers to the most common questions.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border divide-y">
        {faqs.map((item, index) => {
          const isOpen = openIndex === index;
          return (
            <div key={item.q} className="p-4 sm:p-6">
              <button
                type="button"
                onClick={() => toggleItem(index)}
                className="w-full flex items-center justify-between text-left"
              >
                <h3 className="text-lg font-semibold text-gray-800">
                  {item.q}
                </h3>
                <span className="ml-4 text-primary-600">
                  {isOpen ? <FiMinus /> : <FiPlus />}
                </span>
              </button>
              {isOpen && (
                <p className="mt-3 text-sm sm:text-base text-gray-600">
                  {item.a}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-8 bg-gradient-to-r from-primary-50 to-primary-50 border border-primary-100 rounded-xl p-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-1">
            Still have questions?
          </h3>
          <p className="text-sm text-gray-600">
            We're here to help you. Reach out to our customer support team.
          </p>
          <Link
            to="/contact"
            className="inline-flex mt-3 text-sm font-semibold text-primary-700 hover:text-primary-900"
          >
            Contact us
          </Link>
        </div>
      </div>
    </div>
  );
}
