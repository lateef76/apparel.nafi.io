// src/pages/Home.jsx
import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import NewsletterForm from "../components/NewsletterForm";
import { collection, query, limit, getDocs, where } from "firebase/firestore";
import { db } from "../lib/firebase";
import { getCategories } from "../services/searchService";
import {
  FiShoppingBag,
  FiArrowRight,
  FiHeart,
  FiTruck,
  FiRotateCcw,
  FiShield,
  FiStar,
} from "react-icons/fi";
import { MdCheckroom, MdLocalLaundryService, MdMan } from "react-icons/md";

import type { Product } from "../types";

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [slideIndex, setSlideIndex] = useState(0);
  const [categories, setCategories] = useState<string[]>([]);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const featuredSliderRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef(false);

  // Icon mapping for categories
  const categoryIconMap: { [key: string]: any } = {
    shirt: MdCheckroom,
    shoes: MdLocalLaundryService,
    bags: MdMan,
    other: MdCheckroom,
  };

  // Hero background images - Sardius Couture from Cloudinary
  const heroImages = [
    "https://res.cloudinary.com/dxjrmcfmm/image/upload/v1774536911/photo_2026-03-26_14-52-01_pjkoqc.jpg",
    "https://res.cloudinary.com/dxjrmcfmm/image/upload/v1774536913/photo_2026-03-26_14-51-54_c41tnw.jpg",
    "https://res.cloudinary.com/dxjrmcfmm/image/upload/v1774536188/SaveClip.App_481015168_18147451525367573_2038958656313325957_n_kchgck.webp",
    "https://res.cloudinary.com/dxjrmcfmm/image/upload/v1774536186/SaveClip.App_625844966_18115282672539351_3952790482147278936_n_sozfie.webp",
  ];

  // Auto-rotate images
  useEffect(() => {
    const interval = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % heroImages.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [heroImages.length]);

  useEffect(() => {
    let isMounted = true;

    async function fetchProducts() {
      try {
        const q = query(
          collection(db, "products"),
          where("isFeatured", "==", true),
          limit(10),
        );

        const querySnapshot = await getDocs(q);
        const products = querySnapshot.docs
          .map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }))
          .sort((a: any, b: any) => {
            const dateA = new Date(a.created_at || 0).getTime();
            const dateB = new Date(b.created_at || 0).getTime();
            return dateB - dateA;
          });

        if (isMounted && products) {
          setFeaturedProducts(products || []);
        }

        // Fetch categories dynamically
        try {
          const fetchedCategories = await getCategories();
          if (isMounted) {
            setCategories(fetchedCategories);
            setCategoryError(null);
          }
        } catch (err) {
          console.error("Error fetching categories:", err);
          if (isMounted) {
            setCategoryError("Failed to load categories");
            setCategories([]);
          }
        }
      } catch (err) {
        console.error("Error:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  // Auto-scroll mobile slider for featured products smoothly
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = 0;
    const pixelsPerSecond = 30; // Scrolling speed

    const animateContent = (currentTime: number) => {
      const slider = featuredSliderRef.current;

      // Only animate on mobile devices and when not hovered/touched
      if (
        slider &&
        featuredProducts.length > 0 &&
        window.innerWidth < 640 &&
        !isHoveredRef.current
      ) {
        if (!lastTime) lastTime = currentTime;
        const deltaTime = (currentTime - lastTime) / 1000;

        slider.scrollLeft += pixelsPerSecond * deltaTime;

        // Loop back smoothly
        if (slider.scrollLeft >= slider.scrollWidth - slider.clientWidth - 1) {
          slider.scrollLeft = 0;
        }
      } else {
        lastTime = 0; // Reset timer when paused or not applicable
      }

      animationFrameId = requestAnimationFrame(animateContent);
    };

    animationFrameId = requestAnimationFrame(animateContent);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [featuredProducts]);

  return (
    <div className="bg-neutral-50">
      {/* Hero Section with Image Slider Background */}
      <section className="relative min-h-screen lg:min-h-[150vh] flex items-center justify-center overflow-hidden">
        {/* Image Slides with Fade Transition */}
        <div className="absolute inset-0 w-full h-full">
          {heroImages.map((src, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-2000 ${
                index === slideIndex ? "opacity-100" : "opacity-0"
              }`}
            >
              <img
                src={src}
                alt={`Sardius Couture ${index + 1}`}
                className="w-full h-full object-cover object-center"
              />
            </div>
          ))}
          {/* Gradient overlay for better text visibility */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/50"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-4xl mx-auto px-3 sm:px-4 text-center text-white">
          <div className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-4 sm:mb-6 animate-fade-in">
            <span className="text-white/90 text-xs tracking-[0.15em] sm:tracking-[0.2em] uppercase">
              Sardius Couture - Est. 2024
            </span>
          </div>

          <h1 className="text-6xl sm:text-7xl lg:text-8xl font-light text-white mb-4 sm:mb-6 leading-tight animate-fade-in-up">
            Where Style
            <span className="block font-serif italic text-primary-400 mt-1 sm:mt-2">
              Meets Elegance
            </span>
          </h1>

          <p className="text-xl sm:text-xl md:text-xl text-white/85 mb-8 sm:mb-12 max-w-2xl mx-auto font-light animate-fade-in-up animation-delay-200 px-2">
            Discover our carefully curated collection of timeless pieces
            designed for the modern individual who values quality and
            authenticity.
          </p>

          {/* Slide Indicators */}
          <div className="flex justify-center space-x-3 mb-6 sm:mb-8 animate-fade-in-up animation-delay-300">
            {heroImages.map((_, index) => (
              <button
                key={index}
                onClick={() => setSlideIndex(index)}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  index === slideIndex
                    ? "bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)] scale-110"
                    : "bg-white/40 hover:bg-white/70"
                }`}
                aria-label={`View slide ${index + 1}`}
              />
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 animate-fade-in-up animation-delay-400 px-2">
            <Link
              to="/shop"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-primary-700 to-primary-500 text-white rounded-full hover:shadow-2xl transition-all transform hover:scale-105 group font-semibold text-sm sm:text-base"
            >
              <FiShoppingBag className="mr-2 h-4 sm:h-5 w-4 sm:w-5" />
              Explore Collection
              <FiArrowRight className="ml-2 h-3 sm:h-4 w-3 sm:w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="#our-heritage"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 bg-white/10 backdrop-blur-md text-white rounded-full hover:bg-white/20 transition-all border border-white/30 group font-semibold text-sm sm:text-base"
            >
              <FiHeart className="mr-2 h-4 sm:h-5 w-4 sm:w-5" />
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* Trust Badges Section */}
      <section className="bg-neutral-50 py-12 sm:py-16 border-b-2 border-primary-400">
        <div className="max-w-7xl mx-auto px-3 sm:px-4">
          <div className="grid grid-cols-4 gap-2 sm:gap-6 lg:gap-8">
            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-700 to-primary-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <FiTruck className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-xs sm:text-base leading-tight">
                Free Delivery
              </h3>
              <p className="text-[10px] sm:text-sm text-gray-600 hidden sm:block">
                All orders
              </p>
            </div>
            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-700 to-primary-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <FiRotateCcw className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-xs sm:text-base leading-tight">
                Easy Returns
              </h3>
              <p className="text-[10px] sm:text-sm text-gray-600 hidden sm:block">
                30-day return policy
              </p>
            </div>
            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-700 to-primary-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <FiShield className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-xs sm:text-base leading-tight">
                Secure Payment
              </h3>
              <p className="text-[10px] sm:text-sm text-gray-600 hidden sm:block">
                100% protected checkout
              </p>
            </div>
            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-700 to-primary-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <FiStar className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-xs sm:text-base leading-tight">
                Premium Quality
              </h3>
              <p className="text-[10px] sm:text-sm text-gray-600 hidden sm:block">
                Handpicked collections
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collection - Enhanced Grid */}
      <section className="py-16 sm:py-20 md:py-28 bg-neutral-50 relative overflow-hidden border-b-2 border-primary-400">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-100/20 rounded-full -mr-48 -mt-48 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-100/20 rounded-full -ml-48 -mb-48 blur-3xl"></div>

        <div className="max-w-7xl mx-auto px-3 sm:px-4 relative z-10">
          <div className="text-center mb-12 sm:mb-16 md:mb-20">
            <span className="inline-block text-primary-700 text-xs sm:text-sm tracking-[0.2em] uppercase font-semibold mb-2 sm:mb-4">
              New Collection
            </span>
            <h2 className="text-4xl sm:text-5xl md:text-5xl lg:text-5xl font-light text-gray-900 mb-4 sm:mb-6">
              Featured Pieces
            </h2>
            <div className="w-12 sm:w-16 h-1 bg-gradient-to-r from-primary-700 to-primary-500 mx-auto mb-4 sm:mb-6"></div>
            <p className="text-sm sm:text-base md:text-lg text-gray-600 max-w-2xl mx-auto px-2">
              Handpicked pieces from our latest collection that define timeless
              elegance
            </p>
          </div>

          {loading ? (
            <div className="flex overflow-x-auto sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 md:gap-8 pb-4 scrollbar-hide snap-x">
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className="group bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 animate-pulse shrink-0 w-[55vw] sm:w-auto snap-start"
                >
                  <div className="block relative aspect-square overflow-hidden bg-neutral-50">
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
            <div
              ref={featuredSliderRef}
              onMouseEnter={() => (isHoveredRef.current = true)}
              onMouseLeave={() => (isHoveredRef.current = false)}
              onTouchStart={() => (isHoveredRef.current = true)}
              onTouchEnd={() => (isHoveredRef.current = false)}
              className="flex overflow-x-auto sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 md:gap-8 pb-4 scrollbar-hide"
            >
              {featuredProducts.map((product, index) => (
                <div
                  key={product.id}
                  className="animate-fade-in-up shrink-0 w-[55vw] sm:w-auto"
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
              className="inline-flex items-center px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-primary-700 to-primary-500 text-white rounded-full hover:shadow-xl transition-all transform hover:scale-105 font-semibold group text-sm sm:text-base"
            >
              View Full Collection
              <FiArrowRight className="ml-2 h-3 sm:h-4 w-3 sm:w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* Brand Story - Enhanced */}
      <section
        id="our-heritage"
        className="py-16 sm:py-20 md:py-28 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden border-b-2 border-primary-400"
      >
        <div className="max-w-4xl mx-auto px-3 sm:px-4 relative z-10">
          <div className="text-center mb-10 sm:mb-16">
            <span className="inline-block text-primary-700 text-xs sm:text-sm tracking-[0.2em] uppercase font-semibold mb-2 sm:mb-4">
              Our Heritage
            </span>
            <h2 className="text-5xl sm:text-6xl md:text-6xl font-light text-gray-900 mb-6 sm:mb-8">
              <span className="font-serif italic text-primary-700">
                Crafted with
              </span>{" "}
              Purpose
            </h2>
          </div>

          <div className="prose prose-lg max-w-none text-center">
            <p className="text-base sm:text-lg md:text-xl text-gray-700 leading-relaxed mb-6 sm:mb-8 px-2">
              At{" "}
              <span className="font-semibold text-primary-700">
                Sardius Couture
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
              <p className="text-3xl sm:text-4xl font-light text-primary-700 mb-1 sm:mb-2">
                500+
              </p>
              <p className="text-xs sm:text-sm md:text-base text-gray-600 font-medium">
                Happy Customers
              </p>
            </div>
            <div className="text-center">
              <p className="text-3xl sm:text-4xl font-light text-primary-700 mb-1 sm:mb-2">
                1000+
              </p>
              <p className="text-xs sm:text-sm md:text-base text-gray-600 font-medium">
                Products Sold
              </p>
            </div>
            <div className="text-center">
              <p className="text-3xl sm:text-4xl font-light text-primary-700 mb-1 sm:mb-2">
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
      <section className="py-16 sm:py-20 md:py-28 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-4">
          <div className="text-center mb-10 sm:mb-16">
            <h2 className="text-4xl sm:text-5xl md:text-5xl lg:text-5xl font-light text-gray-900 mb-3 sm:mb-4">
              Shop by Category
            </h2>
            <div className="w-12 sm:w-16 h-1 bg-gradient-to-r from-primary-700 to-primary-500 mx-auto"></div>
          </div>

          <div className="flex overflow-x-auto md:grid md:grid-cols-3 gap-4 sm:gap-6 md:gap-8 pb-4 scrollbar-hide snap-x">
            {categories.map((category) => {
              const IconComponent =
                categoryIconMap[category.toLowerCase()] || MdCheckroom;
              return (
                <Link
                  key={category}
                  to={`/shop?category=${category}`}
                  className="group relative h-56 sm:h-72 md:h-80 bg-white rounded-3xl border border-primary-50 shadow-sm hover:shadow-xl transition-all transform hover:-translate-y-2 flex flex-col items-center justify-center p-6 text-center shrink-0 w-[75vw] md:w-auto snap-start"
                >
                  <div className="w-28 h-28 bg-primary-50 rounded-full flex items-center justify-center mb-6 group-hover:bg-primary-100 transition-colors duration-500">
                    <IconComponent className="h-14 w-14 text-primary-600 group-hover:scale-110 transition-transform duration-500" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-gray-900 mb-2 capitalize">
                    {category}
                  </h3>
                  <div className="flex items-center text-primary-600 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                    <span className="text-sm font-semibold uppercase tracking-wider">
                      Shop Now
                    </span>
                    <FiArrowRight className="ml-2 h-4 w-4" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 md:py-28 bg-gradient-to-br from-primary-900 via-primary-800 to-primary-900 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 blur-3xl"></div>

        <div className="max-w-3xl mx-auto px-3 sm:px-4 relative z-10 text-center">
          <span className="inline-block text-primary-300 text-xs sm:text-sm tracking-[0.2em] uppercase font-semibold mb-4 sm:mb-6">
            Stay Updated
          </span>
          <h2 className="text-4xl sm:text-5xl md:text-5xl lg:text-5xl font-light text-white mb-4 sm:mb-6">
            Subscribe to Our Newsletter
          </h2>
          <p className="text-primary-100 text-base sm:text-lg mb-8 sm:mb-10 max-w-xl mx-auto px-2">
            Get exclusive offers, new arrivals, and styling tips delivered to
            your inbox
          </p>

          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
