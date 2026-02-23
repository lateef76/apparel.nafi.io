// src/pages/Home.jsx
import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import NewsletterForm from "../components/NewsletterForm";
import { collection, query, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import {
  FiShoppingBag,
  FiArrowRight,
  FiHeart,
  FiTruck,
  FiRotateCcw,
  FiShield,
  FiStar,
} from "react-icons/fi";

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true); // products loading
  const [videoIndex, setVideoIndex] = useState(0);
  const videoRefs = useRef([]);

  // Cloudinary video URLs with transformation for better streaming
  const videos = [
    "https://res.cloudinary.com/dxjrmcfmm/video/upload/q_auto,w_1920,h_1080/v1771859560/6121230-uhd_4096_2160_25fps_wvibo3.mp4",
    "https://res.cloudinary.com/dxjrmcfmm/video/upload/q_auto,w_1920,h_1080/v1771859419/8423878-uhd_4096_2160_25fps_hcmji4.mp4",
    "https://res.cloudinary.com/dxjrmcfmm/video/upload/q_auto,w_1920,h_1080/v1771858192/8387487-uhd_4096_2160_25fps_ercgzf.mp4",
    "https://res.cloudinary.com/dxjrmcfmm/video/upload/q_auto,w_1920,h_1080/v1771858317/6120425-uhd_4096_2160_25fps_i7s191.mp4",
  ];

  // Fallback images in case videos don't load
  const fallbackImages = [
    "https://images.pexels.com/photos/994523/pexels-photo-994523.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
    "https://images.pexels.com/photos/1082529/pexels-photo-1082529.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
    "https://images.pexels.com/photos/1021299/pexels-photo-1021299.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
    "https://images.pexels.com/photos/1485031/pexels-photo-1485031.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
  ];

  // Auto-rotate videos
  useEffect(() => {
    const interval = setInterval(() => {
      setVideoIndex((prev) => (prev + 1) % videos.length);
    }, 8000); // Change video every 8 seconds
    return () => clearInterval(interval);
  }, [videos.length]);

  // Play/pause videos based on index
  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (video) {
        if (index === videoIndex) {
          video.play().catch((err) => console.log("Autoplay prevention:", err));
        } else {
          video.pause();
        }
      }
    });
  }, [videoIndex]);

  useEffect(() => {
    let isMounted = true;

    async function fetchProducts() {
      try {
        const q = query(
          collection(db, "products"),
          orderBy("created_at", "desc"),
          limit(4),
        );

        const querySnapshot = await getDocs(q);
        const products = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        if (isMounted && products) {
          setFeaturedProducts(products || []);
        }
      } catch (err) {
        console.error("Error:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchProducts();

    // Set playback rate for all videos
    videoRefs.current.forEach((video) => {
      if (video) video.playbackRate = 0.75; // Slow motion effect
    });

    return () => {
      isMounted = false;
    };
  }, []);

  // Show the hero immediately; keep a loader only for the featured products

  return (
    <div className="bg-white">
      {/* Hero Section with Multiple Video Background */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Multiple Videos with Fade Transition */}
        <div className="absolute inset-0 w-full h-full">
          {videos.map((src, index) => (
            <div
              key={src}
              className={`absolute inset-0 transition-opacity duration-2000 ${
                index === videoIndex ? "opacity-100" : "opacity-0"
              }`}
            >
              <video
                ref={(el) => (videoRefs.current[index] = el)}
                loop
                muted
                playsInline
                preload="auto"
                className="absolute min-w-full min-h-full object-cover"
                onError={(e) => console.error("Video error:", e)}
              >
                <source src={src} type="video/mp4" />
              </video>
              {/* Fallback image */}
              <img
                src={fallbackImages[index]}
                alt="Fashion background"
                className="absolute min-w-full min-h-full object-cover"
              />
            </div>
          ))}
          {/* Gradient overlay for better text visibility */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/50"></div>
        </div>

        {/* Video Indicators */}
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 flex space-x-2">
          {videos.map((_, index) => (
            <button
              key={index}
              onClick={() => setVideoIndex(index)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === videoIndex
                  ? "w-8 bg-white"
                  : "w-2 bg-white/50 hover:bg-white/80"
              }`}
              aria-label={`View video ${index + 1}`}
            />
          ))}
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-4xl mx-auto px-3 sm:px-4 text-center text-white">
          <div className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-4 sm:mb-6 animate-fade-in">
            <span className="text-white/90 text-xs tracking-[0.15em] sm:tracking-[0.2em] uppercase">
              ✨ Nafi's Apparel - Est. 2024
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-light text-white mb-4 sm:mb-6 leading-tight animate-fade-in-up">
            Where Style
            <span className="block font-serif italic text-amber-300 mt-1 sm:mt-2">
              Meets Elegance
            </span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-white/85 mb-6 sm:mb-10 max-w-2xl mx-auto font-light animate-fade-in-up animation-delay-200 px-2">
            Discover our carefully curated collection of timeless pieces
            designed for the modern individual who values quality and
            authenticity.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 animate-fade-in-up animation-delay-400 px-2">
            <Link
              to="/shop"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-indigo-600 to-amber-500 text-white rounded-full hover:shadow-2xl transition-all transform hover:scale-105 group font-semibold text-sm sm:text-base"
            >
              <FiShoppingBag className="mr-2 h-4 sm:h-5 w-4 sm:w-5" />
              Explore Collection
              <FiArrowRight className="ml-2 h-3 sm:h-4 w-3 sm:w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <button className="w-full sm:w-auto inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 bg-white/10 backdrop-blur-md text-white rounded-full hover:bg-white/20 transition-all border border-white/30 group font-semibold text-sm sm:text-base">
              <FiHeart className="mr-2 h-4 sm:h-5 w-4 sm:w-5" />
              Learn More
            </button>
          </div>
        </div>

        {/* Minimal scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
          <div className="w-5 h-8 border border-white/50 rounded-full flex justify-center">
            <div className="w-1 h-2 bg-white/50 rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Trust Badges Section */}
      <section className="bg-gradient-to-r from-white via-indigo-50 to-white py-12 sm:py-16 border-b border-indigo-100">
        <div className="max-w-7xl mx-auto px-3 sm:px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="text-center group">
              <div className="w-12 sm:w-16 h-12 sm:h-16 bg-gradient-to-br from-indigo-600 to-amber-500 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
                <FiTruck className="h-6 sm:h-8 w-6 sm:w-8 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">
                Free Shipping
              </h3>
              <p className="text-xs sm:text-sm text-gray-600">
                On orders above $100
              </p>
            </div>
            <div className="text-center group">
              <div className="w-12 sm:w-16 h-12 sm:h-16 bg-gradient-to-br from-indigo-600 to-amber-500 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
                <FiRotateCcw className="h-6 sm:h-8 w-6 sm:w-8 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">
                Easy Returns
              </h3>
              <p className="text-xs sm:text-sm text-gray-600">
                30-day return policy
              </p>
            </div>
            <div className="text-center group">
              <div className="w-12 sm:w-16 h-12 sm:h-16 bg-gradient-to-br from-indigo-600 to-amber-500 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
                <FiShield className="h-6 sm:h-8 w-6 sm:w-8 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">
                Secure Payment
              </h3>
              <p className="text-xs sm:text-sm text-gray-600">
                100% protected checkout
              </p>
            </div>
            <div className="text-center group">
              <div className="w-12 sm:w-16 h-12 sm:h-16 bg-gradient-to-br from-indigo-600 to-amber-500 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
                <FiStar className="h-6 sm:h-8 w-6 sm:w-8 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">
                Premium Quality
              </h3>
              <p className="text-xs sm:text-sm text-gray-600">
                Handpicked collections
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collection - Enhanced Grid */}
      <section className="py-16 sm:py-20 md:py-28 bg-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/20 rounded-full -mr-48 -mt-48 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-100/20 rounded-full -ml-48 -mb-48 blur-3xl"></div>

        <div className="max-w-7xl mx-auto px-3 sm:px-4 relative z-10">
          <div className="text-center mb-12 sm:mb-16 md:mb-20">
            <span className="inline-block text-indigo-600 text-xs sm:text-sm tracking-[0.2em] uppercase font-semibold mb-2 sm:mb-4">
              New Collection
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-light text-gray-900 mb-4 sm:mb-6">
              Featured Pieces
            </h2>
            <div className="w-12 sm:w-16 h-1 bg-gradient-to-r from-indigo-600 to-amber-500 mx-auto mb-4 sm:mb-6"></div>
            <p className="text-sm sm:text-base md:text-lg text-gray-600 max-w-2xl mx-auto px-2">
              Handpicked pieces from our latest collection that define timeless
              elegance
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
              {[0, 1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="group bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 animate-pulse"
                >
                  <div className="block relative aspect-square overflow-hidden bg-gray-50">
                    <div className="w-full h-full bg-gray-200" />
                  </div>
                  <div className="p-4 sm:p-6">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-4" />
                    <div className="h-8 bg-gray-200 rounded w-20" />
                  </div>
                </div>
              ))}
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="text-center py-12 sm:py-16">
              <p className="text-gray-500 text-base sm:text-lg">
                Collection coming soon. Check back later!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
              {featuredProducts.map((product, index) => (
                <div
                  key={product.id}
                  className="animate-fade-in-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-12 sm:mt-16 md:mt-20">
            <Link
              to="/shop"
              className="inline-flex items-center px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-indigo-600 to-amber-500 text-white rounded-full hover:shadow-xl transition-all transform hover:scale-105 font-semibold group text-sm sm:text-base"
            >
              View Full Collection
              <FiArrowRight className="ml-2 h-3 sm:h-4 w-3 sm:w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* Brand Story - Enhanced */}
      <section className="py-16 sm:py-20 md:py-28 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_20%,rgba(99,102,241,0.05)_20%,rgba(99,102,241,0.05)_40%,transparent_40%,transparent_60%,rgba(99,102,241,0.05)_60%,rgba(99,102,241,0.05)_80%,transparent_80%,transparent)] bg-[length:50px_50px]"></div>

        <div className="max-w-4xl mx-auto px-3 sm:px-4 relative z-10">
          <div className="text-center mb-10 sm:mb-16">
            <span className="inline-block text-indigo-600 text-xs sm:text-sm tracking-[0.2em] uppercase font-semibold mb-2 sm:mb-4">
              Our Heritage
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light text-gray-900 mb-6 sm:mb-8">
              <span className="font-serif italic">Crafted with</span> Purpose
            </h2>
          </div>

          <div className="prose prose-lg max-w-none text-center">
            <p className="text-base sm:text-lg md:text-xl text-gray-700 leading-relaxed mb-6 sm:mb-8 px-2">
              At{" "}
              <span className="font-semibold text-indigo-600">
                Nafi's Apparel
              </span>
              , we believe that true style is found in simplicity and
              authenticity. Each piece is thoughtfully designed to become a
              cherished part of your wardrobe, transcending seasons and trends.
            </p>
            <p className="text-base sm:text-lg md:text-xl text-gray-700 leading-relaxed px-2">
              We're committed to sustainable practices and ethical sourcing,
              ensuring that every garment tells a story of quality and care.
              Founded on the principle that fashion should be accessible without
              compromising on excellence.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 mt-10 sm:mt-16 pt-10 sm:pt-16 border-t border-gray-200">
            <div className="text-center">
              <p className="text-3xl sm:text-4xl font-light text-indigo-600 mb-1 sm:mb-2">
                500+
              </p>
              <p className="text-xs sm:text-sm md:text-base text-gray-600 font-medium">
                Happy Customers
              </p>
            </div>
            <div className="text-center">
              <p className="text-3xl sm:text-4xl font-light text-indigo-600 mb-1 sm:mb-2">
                1000+
              </p>
              <p className="text-xs sm:text-sm md:text-base text-gray-600 font-medium">
                Products Sold
              </p>
            </div>
            <div className="text-center">
              <p className="text-3xl sm:text-4xl font-light text-indigo-600 mb-1 sm:mb-2">
                4.9★
              </p>
              <p className="text-xs sm:text-sm md:text-base text-gray-600 font-medium">
                Average Rating
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Showcase */}
      <section className="py-16 sm:py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-4">
          <div className="text-center mb-10 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-light text-gray-900 mb-3 sm:mb-4">
              Shop by Category
            </h2>
            <div className="w-12 sm:w-16 h-1 bg-gradient-to-r from-indigo-600 to-amber-500 mx-auto"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            {[
              {
                name: "Women's Collection",
                color: "from-pink-500 to-rose-500",
              },
              {
                name: "Men's Collection",
                color: "from-blue-500 to-indigo-600",
              },
              { name: "New Arrivals", color: "from-purple-500 to-pink-500" },
            ].map((category, index) => (
              <Link
                key={index}
                to="/shop"
                className="group relative h-56 sm:h-72 md:h-80 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all transform hover:scale-105"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-80 group-hover:opacity-90 transition-opacity`}
                ></div>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-light text-white mb-3 sm:mb-4 text-center px-2">
                    {category.name}
                  </h3>
                  <div className="flex items-center text-white group-hover:translate-x-2 transition-transform">
                    <span className="text-sm sm:text-base md:text-lg font-medium">
                      Shop Now
                    </span>
                    <FiArrowRight className="ml-2 h-4 sm:h-5 w-4 sm:w-5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 sm:py-20 md:py-28 bg-gradient-to-r from-indigo-900 via-indigo-800 to-amber-900 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 blur-3xl"></div>

        <div className="max-w-3xl mx-auto px-3 sm:px-4 relative z-10 text-center">
          <span className="inline-block text-indigo-300 text-xs sm:text-sm tracking-[0.2em] uppercase font-semibold mb-4 sm:mb-6">
            Stay Updated
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-light text-white mb-4 sm:mb-6">
            Subscribe to Our Newsletter
          </h2>
          <p className="text-indigo-100 text-base sm:text-lg mb-8 sm:mb-10 max-w-xl mx-auto px-2">
            Get exclusive offers, new arrivals, and styling tips delivered to
            your inbox
          </p>

          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
