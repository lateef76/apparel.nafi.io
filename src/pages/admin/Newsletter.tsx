// src/pages/admin/Newsletter.jsx
import { FiMail, FiUsers, FiTrendingUp, FiSend } from "react-icons/fi";
import NewsletterForm from "../../components/NewsletterForm";

export default function NewsletterAdmin() {
  const stats = [
    { label: "Subscribers", value: "0", icon: FiUsers },
    { label: "Open Rate", value: "0%", icon: FiTrendingUp },
    { label: "Campaigns", value: "0", icon: FiSend },
  ];

  return (
    <div className="space-y-4 md:space-y-6 p-3 sm:p-4 md:p-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-neutral-800">
          Newsletter
        </h1>
        <p className="text-sm sm:text-base text-neutral-500 mt-1">
          Create updates and keep your customers engaged.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className="bg-white rounded-xl shadow-sm border border-neutral-200 p-4 flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center">
              <item.icon className="h-5 w-5 text-primary-600" />
            </div>
            <div>
              <p className="text-lg font-semibold text-neutral-800">
                {item.value}
              </p>
              <p className="text-xs text-neutral-500">{item.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <div className="bg-gradient-to-br from-primary-500 to-primary-900 rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden border border-primary-400/20">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl pointer-events-none" />
          <div className="relative z-10 flex items-center gap-2 mb-6">
            <FiMail className="h-6 w-6 text-primary-200" />
            <h2 className="text-xl font-bold text-white font-serif">
              Send Newsletter
            </h2>
          </div>
          <div className="relative z-10">
            <NewsletterForm size="default" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-neutral-200">
          <h2 className="text-lg font-semibold text-neutral-800 mb-3">
            Best Practices
          </h2>
          <ul className="space-y-2 text-sm text-neutral-600">
            <li>Segment your audience by interest and purchase history.</li>
            <li>Keep subject lines short and clear for higher open rates.</li>
            <li>
              Send at consistent times so customers recognize your cadence.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
