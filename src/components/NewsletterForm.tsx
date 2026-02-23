// src/components/NewsletterForm.jsx
import { useState } from "react";
import { FiMail, FiCheckCircle, FiAlertCircle, FiUser } from "react-icons/fi";
import { newsletterService } from "../services/newsletterService";

export default function NewsletterForm({ size = "small" }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await newsletterService.subscribe(email, name);

    if (result.success) {
      setSuccess(true);
      setEmail("");
      setName("");
    } else {
      setError(result.message);
    }

    setLoading(false);
  };

  // Size configurations
  const sizes = {
    small: {
      container: "space-y-2",
      inputWrapper: "flex flex-col gap-2",
      field: "relative",
      input:
        "w-full pl-7 pr-2 py-1.5 bg-slate-800 border border-slate-700 rounded text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs",
      icon: "absolute left-2 top-1/2 -translate-y-1/2 text-gray-500 h-3 w-3",
      button:
        "w-full bg-amber-500 text-slate-900 px-3 py-1.5 rounded text-xs font-medium hover:bg-amber-400 transition-colors disabled:opacity-50 flex items-center justify-center space-x-1",
      buttonIcon: "h-3 w-3",
      successText: "text-xs",
      helperText: "text-[10px]",
      successContainer:
        "bg-green-900/30 border border-green-800 rounded p-3 text-center",
    },
    default: {
      container: "space-y-4",
      inputWrapper: "flex flex-col gap-3",
      field: "relative",
      input:
        "w-full pl-10 pr-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm",
      icon: "absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 h-4 w-4",
      button:
        "w-full bg-amber-500 text-slate-900 px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-amber-400 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2",
      buttonIcon: "h-4 w-4",
      successText: "text-sm",
      helperText: "text-xs",
      successContainer: "text-center py-4",
    },
  };

  const style = sizes[size] || sizes.default;

  if (success) {
    return (
      <div
        className={
          size === "small" ? style.successContainer : "text-center py-4"
        }
      >
        <FiCheckCircle
          className={`${size === "small" ? "h-8 w-8" : "h-12 w-12"} text-green-500 mx-auto mb-2`}
        />
        <p className={`${style.successText} text-gray-600`}>
          {size === "small" ? "Check your email! 📧" : "Check Your Email! 📧"}
        </p>
        {size !== "small" && (
          <p className="text-sm text-gray-500 mt-1">
            We've sent a confirmation link to your inbox.
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      {size !== "small" && (
        <>
          <h3 className="text-lg font-semibold text-white mb-4">
            Subscribe to Our Newsletter
          </h3>
          <p className="text-sm text-gray-400 mb-4">
            Get exclusive offers, style tips, and new arrivals directly in your
            inbox.
          </p>
        </>
      )}

      <form onSubmit={handleSubmit} className={style.container}>
        <div className={style.inputWrapper}>
          {/* Name Field with Icon */}
          <div className={style.field}>
            <FiUser className={style.icon} />
            <input
              type="text"
              placeholder="Your name (optional)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={style.input}
            />
          </div>

          {/* Email Field with Icon */}
          <div className={style.field}>
            <FiMail className={style.icon} />
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={style.input}
            />
          </div>

          <button type="submit" disabled={loading} className={style.button}>
            {loading ? (
              <div className="w-3 h-3 border border-slate-900 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <FiMail className={style.buttonIcon} />
                <span>Subscribe</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="flex items-center space-x-1 text-red-400 text-[10px]">
            <FiAlertCircle className="h-2.5 w-2.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <p className={`${style.helperText} text-gray-500`}>
          No spam. Unsubscribe anytime.
        </p>
      </form>
    </div>
  );
}
