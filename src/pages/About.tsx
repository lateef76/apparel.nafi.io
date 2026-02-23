// src/pages/About.tsx
import { Link } from "react-router-dom";
import {
  FiHeart,
  FiTruck,
  FiShield,
  FiAward,
  FiUsers,
  FiTarget,
} from "react-icons/fi";

export default function About() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white py-12 sm:py-16 lg:py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold mb-4 sm:mb-6">
            About Modern Store
          </h1>
          <p className="text-base sm:text-lg lg:text-xl opacity-90 max-w-2xl mx-auto">
            Curating exceptional fashion and quality products since 2020
          </p>
        </div>
      </div>

      {/* Our Story */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center mb-16 sm:mb-20 lg:mb-24">
          <div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-gray-900 mb-4 sm:mb-6">
              Our Story
            </h2>
            <div className="space-y-4 text-gray-700 text-sm sm:text-base">
              <p>
                Founded in 2020, Modern Store began with a simple mission: to
                make premium fashion accessible to everyone. We believe that
                style shouldn't come with a premium price tag, and quality
                should never be compromised.
              </p>
              <p>
                What started as a small online boutique has grown into a trusted
                destination for fashion-forward individuals seeking unique
                pieces that reflect their personal style. We carefully curate
                every item in our collection, ensuring it meets our high
                standards for quality, sustainability, and design.
              </p>
              <p>
                Today, we're proud to serve thousands of customers worldwide,
                helping them discover pieces they love while building a more
                sustainable fashion future.
              </p>
            </div>
          </div>
          <div className="order-first lg:order-last">
            <img
              src="https://images.pexels.com/photos/1884583/pexels-photo-1884583.jpeg?auto=compress&cs=tinysrgb&w=800"
              alt="Our Store"
              className="rounded-lg shadow-xl w-full h-64 sm:h-80 lg:h-96 object-cover"
            />
          </div>
        </div>

        {/* Values */}
        <div className="mb-16 sm:mb-20 lg:mb-24">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-gray-900 text-center mb-8 sm:mb-12">
            Our Values
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                icon: FiHeart,
                title: "Passion for Quality",
                desc: "Every product is carefully selected and inspected to ensure it meets our high standards.",
              },
              {
                icon: FiUsers,
                title: "Customer First",
                desc: "Your satisfaction is our priority. We're here to make your shopping experience exceptional.",
              },
              {
                icon: FiShield,
                title: "Sustainable Practice",
                desc: "We're committed to reducing our environmental impact through responsible sourcing.",
              },
              {
                icon: FiTruck,
                title: "Fast Delivery",
                desc: "Quick and reliable shipping to get your items to you as fast as possible.",
              },
              {
                icon: FiAward,
                title: "Authentic Products",
                desc: "100% genuine products from trusted brands and manufacturers.",
              },
              {
                icon: FiTarget,
                title: "Fair Pricing",
                desc: "Competitive prices without compromising on quality or service.",
              },
            ].map((value, index) => (
              <div
                key={index}
                className="bg-white rounded-lg shadow-sm p-6 sm:p-8 hover:shadow-md transition-shadow"
              >
                <value.icon className="w-10 h-10 sm:w-12 sm:h-12 text-indigo-600 mb-4" />
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">
                  {value.title}
                </h3>
                <p className="text-gray-600 text-sm sm:text-base">
                  {value.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Our Promise */}
        <div className="bg-indigo-50 rounded-2xl p-8 sm:p-12 lg:p-16 text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-gray-900 mb-4 sm:mb-6">
            Our Promise to You
          </h2>
          <p className="text-gray-700 max-w-3xl mx-auto mb-6 sm:mb-8 text-sm sm:text-base lg:text-lg leading-relaxed">
            We guarantee that every item you purchase from us will meet your
            expectations. If it doesn't, we'll make it right. That's our promise
            - simple, straightforward, and backed by our commitment to your
            satisfaction.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/shop"
              className="px-6 sm:px-8 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium text-sm sm:text-base"
            >
              Shop Now
            </Link>
            <Link
              to="/contact"
              className="px-6 sm:px-8 py-3 bg-white text-indigo-600 rounded-lg hover:bg-gray-50 transition-colors font-medium border-2 border-indigo-600 text-sm sm:text-base"
            >
              Contact Us
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mt-12 sm:mt-16 lg:mt-20">
          {[
            { number: "10K+", label: "Happy Customers" },
            { number: "50K+", label: "Products Sold" },
            { number: "4.8/5", label: "Average Rating" },
            { number: "100%", label: "Satisfaction Rate" },
          ].map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-sm p-6 text-center"
            >
              <div className="text-2xl sm:text-3xl lg:text-4xl font-bold text-indigo-600 mb-1 sm:mb-2">
                {stat.number}
              </div>
              <div className="text-xs sm:text-sm text-gray-600">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
