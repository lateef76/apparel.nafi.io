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
import { useSettings } from "../hooks/useSettings";


export default function Footer() {
  const { storeSettings } = useSettings();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0a0908] text-primary-200/80 w-full overflow-x-hidden border-t border-primary-900/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 sm:gap-8">
          {/* Brand Column */}
          <div className="flex flex-col items-start mt-2">
            <span className="text-2xl font-serif font-bold tracking-tight text-primary-500 mb-2">
              {storeSettings?.storeName || "Sardius Couture"}
            </span>
            <p className="text-sm text-primary-200/60 leading-relaxed mb-6">
              {storeSettings?.footerDescription || "Discover the perfect blend of modern fashion and timeless elegance. Curated collections for the discerning individual."}
            </p>
            <div className="flex space-x-4 pt-2">
              {storeSettings?.facebookUrl && (
                <a
                  href={storeSettings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-400/70 hover:text-primary-400 hover:scale-110 transition-all duration-300"
                  aria-label="Facebook"
                >
                  <FiFacebook className="h-5 w-5" />
                </a>
              )}
              {storeSettings?.instagramUrl && (
                <a
                  href={storeSettings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-400/70 hover:text-primary-400 hover:scale-110 transition-all duration-300"
                  aria-label="Instagram"
                >
                  <FiInstagram className="h-5 w-5" />
                </a>
              )}
              {storeSettings?.twitterUrl && (
                <a
                  href={storeSettings.twitterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-400/70 hover:text-primary-400 hover:scale-110 transition-all duration-300"
                  aria-label="Twitter"
                >
                  <FiTwitter className="h-5 w-5" />
                </a>
              )}
              {storeSettings?.youtubeUrl && (
                <a
                  href={storeSettings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-400/70 hover:text-primary-400 hover:scale-110 transition-all duration-300"
                  aria-label="YouTube"
                >
                  <FiYoutube className="h-5 w-5" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-serif font-semibold text-white mb-6">
              Quick Links
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  to="/shop"
                  className="text-primary-200/60 hover:text-primary-400 transition-colors"
                >
                  Shop All
                </Link>
              </li>
              <li>
                <Link
                  to="/new-arrivals"
                  className="text-primary-200/60 hover:text-primary-400 transition-colors"
                >
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link
                  to="/sale"
                  className="text-primary-200/60 hover:text-primary-400 transition-colors"
                >
                  Sale
                </Link>
              </li>
              <li>
                <Link
                  to="/collections/bestsellers"
                  className="text-primary-200/60 hover:text-primary-400 transition-colors"
                >
                  Bestsellers
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-lg font-serif font-semibold text-white mb-6">
              Customer Service
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  to="/contact"
                  className="text-primary-200/60 hover:text-primary-400 transition-colors"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  to="/faq"
                  className="text-primary-200/60 hover:text-primary-400 transition-colors"
                >
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  to="/shipping"
                  className="text-primary-200/60 hover:text-primary-400 transition-colors"
                >
                  Shipping & Delivery
                </Link>
              </li>
              <li>
                <Link
                  to="/returns"
                  className="text-primary-200/60 hover:text-primary-400 transition-colors"
                >
                  Returns & Exchanges
                </Link>
              </li>
            </ul>
          </div>


        </div>

        {/* Contact Info Row - Added below the grid */}
        <div className="mt-12 pt-12 border-t border-primary-900/20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
            {/* Email Contact */}
            <div className="flex items-center space-x-3 text-primary-200/60">
              <a
                href={`mailto:${storeSettings?.supportEmail || "contact@sardiuscouture.com"}`}
                className="hover:text-primary-400 transition-colors flex items-center gap-3 group"
              >
                <div className="w-10 h-10 bg-primary-900/20 rounded-full flex items-center justify-center group-hover:bg-primary-900/40 transition-colors">
                  <FiMail className="text-primary-400 group-hover:text-primary-300 transition-colors" />
                </div>
                {storeSettings?.supportEmail || "contact@sardiuscouture.com"}
              </a>
            </div>

            {/* Phone Contact */}
            <div className="flex items-center space-x-3 text-primary-200/60">
              <div className="w-10 h-10 bg-primary-900/20 rounded-full flex items-center justify-center">
                <FiPhone className="h-4 w-4 text-primary-400 shrink-0" />
              </div>
              <a
                href={`tel:${storeSettings?.supportPhone?.replace(/\D/g, '') || "+233558737382"}`}
                className="hover:text-primary-400 transition-colors"
              >
                {storeSettings?.supportPhone || "+233 (0) 558 737 382"}
              </a>
            </div>

            {/* Address Contact */}
            <div className="flex items-center space-x-3 text-primary-200/60">
              <div className="w-10 h-10 bg-primary-900/20 rounded-full flex items-center justify-center">
                <FiMapPin className="h-4 w-4 text-primary-400 shrink-0" />
              </div>
              <span>{storeSettings?.address || "Osu, Accra, Ghana"}</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-primary-900/20 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center text-xs text-primary-400/50">
            <p>© {currentYear} {storeSettings?.storeName || "Sardius Couture"}. All rights reserved.</p>
            <div className="flex space-x-6 mt-6 md:mt-0">
              <Link
                to="/privacy"
                className="hover:text-primary-400 transition-colors"
              >
                Privacy
              </Link>
              <Link
                to="/terms"
                className="hover:text-primary-400 transition-colors"
              >
                Terms
              </Link>
              <Link
                to="/accessibility"
                className="hover:text-primary-400 transition-colors"
              >
                Accessibility
              </Link>
            </div>
            <p className="mt-6 md:mt-0 flex items-center">
              Made with <FiHeart className="text-red-500 mx-1.5 h-3.5 w-3.5" /> in
              Ghana
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
