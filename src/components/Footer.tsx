// src/components/Footer.jsx
import { Link } from "react-router-dom";
import {
  FiHeart,
  FiMail,
  FiPhone,
  FiMapPin,
  FiTwitter,
  FiFacebook,
  FiInstagram,
  FiYoutube,
} from "react-icons/fi";
import NewsletterForm from "./NewsletterForm";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-linear-to-r from-slate-900 via-purple-900 to-slate-900 text-gray-300 w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="space-y-4">
            <h3 className="text-2xl font-serif font-bold text-white mb-4">
              Nafi's<span className="text-amber-400">Apparel</span>
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Discover the perfect blend of modern fashion and timeless
              elegance. Curated collections for the discerning individual.
            </p>
            <div className="flex space-x-4 pt-2">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white hover:scale-110 transition-all duration-300"
                aria-label="Facebook"
              >
                <FiFacebook className="h-5 w-5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white hover:scale-110 transition-all duration-300"
                aria-label="Instagram"
              >
                <FiInstagram className="h-5 w-5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white hover:scale-110 transition-all duration-300"
                aria-label="Twitter"
              >
                <FiTwitter className="h-5 w-5" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white hover:scale-110 transition-all duration-300"
                aria-label="YouTube"
              >
                <FiYoutube className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/shop"
                  className="text-gray-400 hover:text-amber-400 transition-colors"
                >
                  Shop All
                </Link>
              </li>
              <li>
                <Link
                  to="/new-arrivals"
                  className="text-gray-400 hover:text-amber-400 transition-colors"
                >
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link
                  to="/sale"
                  className="text-gray-400 hover:text-amber-400 transition-colors"
                >
                  Sale
                </Link>
              </li>
              <li>
                <Link
                  to="/collections/bestsellers"
                  className="text-gray-400 hover:text-amber-400 transition-colors"
                >
                  Bestsellers
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">
              Customer Service
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/contact"
                  className="text-gray-400 hover:text-amber-400 transition-colors"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  to="/faq"
                  className="text-gray-400 hover:text-amber-400 transition-colors"
                >
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  to="/shipping"
                  className="text-gray-400 hover:text-amber-400 transition-colors"
                >
                  Shipping & Delivery
                </Link>
              </li>
              <li>
                <Link
                  to="/returns"
                  className="text-gray-400 hover:text-amber-400 transition-colors"
                >
                  Returns & Exchanges
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">
              Newsletter
            </h4>
            <p className="text-xs text-gray-400 mb-3">
              Get exclusive offers & updates
            </p>
            <NewsletterForm size="small" />
          </div>
        </div>

        {/* Contact Info Row - Added below the grid */}
        <div className="mt-8 pt-8 border-t border-slate-800">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            {/* Email Contact */}
            <div className="flex items-center space-x-3 text-gray-400">
              <FiMail className="h-5 w-5 text-amber-400 shrink-0" />
              <a
                href="mailto:support@nafisapparel.me"
                className="hover:text-amber-400 transition-colors"
              >
                support@nafisapparel.me
              </a>
            </div>

            {/* Phone Contact */}
            <div className="flex items-center space-x-3 text-gray-400">
              <FiPhone className="h-5 w-5 text-amber-400 shrink-0" />
              <a
                href="tel:+233123456789"
                className="hover:text-amber-400 transition-colors"
              >
                +233 (0) 123 456 789
              </a>
            </div>

            {/* Address Contact */}
            <div className="flex items-center space-x-3 text-gray-400">
              <FiMapPin className="h-5 w-5 text-amber-400 shrink-0" />
              <span>Accra, Ghana</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center text-xs text-gray-500">
            <p>© {currentYear} Nafi's Apparel. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link
                to="/privacy"
                className="hover:text-amber-400 transition-colors"
              >
                Privacy
              </Link>
              <Link
                to="/terms"
                className="hover:text-amber-400 transition-colors"
              >
                Terms
              </Link>
              <Link
                to="/accessibility"
                className="hover:text-amber-400 transition-colors"
              >
                Accessibility
              </Link>
            </div>
            <p className="mt-4 md:mt-0 flex items-center text-gray-500">
              Made with <FiHeart className="text-red-500 mx-1 h-3 w-3" /> in
              Ghana
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
