import { useEffect } from "react";
import { FiX, FiAlertTriangle, FiInfo, FiCheckCircle, FiAlertCircle } from "react-icons/fi";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  title: string;
  message: string;
  type?: "info" | "danger" | "success" | "warning";
  confirmText?: string;
  cancelText?: string;
  showCancel?: boolean;
}

export default function Modal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  type = "info",
  confirmText = "Confirm",
  cancelText = "Cancel",
  showCancel = true,
}: ModalProps) {
  // Prevent scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const iconMap = {
    info: <FiInfo className="h-6 w-6 text-primary-600" />,
    danger: <FiAlertTriangle className="h-6 w-6 text-red-600" />,
    success: <FiCheckCircle className="h-6 w-6 text-green-600" />,
    warning: <FiAlertCircle className="h-6 w-6 text-yellow-600" />,
  };

  const ringMap = {
    info: "ring-primary-100 bg-primary-50",
    danger: "ring-red-100 bg-red-50",
    success: "ring-green-100 bg-green-50",
    warning: "ring-yellow-100 bg-yellow-50",
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-neutral-200">
        {/* Header/Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 rounded-full transition-all"
        >
          <FiX className="h-5 w-5" />
        </button>

        <div className="p-6 pt-8 text-center">
          {/* Icon */}
          <div className={`mx-auto w-14 h-14 rounded-full flex items-center justify-center ring-8 ${ringMap[type]} mb-6`}>
            {iconMap[type]}
          </div>

          <h3 className="text-xl font-serif font-bold text-neutral-900 mb-2">
            {title}
          </h3>
          <p className="text-neutral-600 leading-relaxed">
            {message}
          </p>
        </div>

        {/* Footer Actions */}
        <div className="p-6 pt-0 flex flex-col sm:flex-row gap-3">
          {showCancel && (
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 bg-neutral-100 text-neutral-700 rounded-xl font-semibold hover:bg-neutral-200 transition-all text-sm active:scale-95"
            >
              {cancelText}
            </button>
          )}
          <button
            onClick={() => {
              if (onConfirm) onConfirm();
              onClose();
            }}
            className={`flex-1 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all active:scale-95 shadow-lg ${
              type === "danger" 
                ? "bg-red-600 text-white hover:bg-red-700 shadow-red-600/20" 
                : "bg-primary-500 text-primary-900 hover:bg-primary-600 shadow-primary-500/20"
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
