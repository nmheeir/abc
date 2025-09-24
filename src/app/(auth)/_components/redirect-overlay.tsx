// components/RedirectOverlay.tsx
import React from "react";

interface RedirectOverlayProps {
  isRedirecting: boolean;
}

const RedirectOverlay: React.FC<RedirectOverlayProps> = ({ isRedirecting }) => {
  if (!isRedirecting) return null;

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-white dark:bg-gray-900 transition-opacity duration-500">
      <div className="flex flex-col items-center space-y-4">
        <svg
          className="h-10 w-10 animate-spin text-indigo-600 dark:text-indigo-400"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0
                0 5.373 0 12h4z"
          />
        </svg>
        <p className="text-gray-600 dark:text-gray-300">Đang chuyển hướng...</p>
      </div>
    </div>
  );
};

export default RedirectOverlay;
