"use client";

import { useState } from "react";
import { useTheme } from "@/lib/useTheme";

export default function Header() {
  const { dark, toggle } = useTheme();
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      // The cookie is gone, so this lands on the sign-in form.
      window.location.href = "/login";
    }
  }

  return (
    <header className="bg-teal-600 dark:bg-teal-800 text-white shadow-lg sticky top-0 z-30">
      <div className="px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img
              src="/img/softnet.png"
              alt="SOFTNET Information Technology Center, Inc. logo"
              width={48}
              height={48}
              className="w-12 h-12 overflow-hidden block"
            />
            <div>
              <h1 className="text-xl md:text-2xl font-bold">
                🏥 Student Demography Information
              </h1>
              <p className="text-teal-100 dark:text-teal-200 mt-0.5 text-xs md:text-sm">
                SOFTNET Information Technology Center, Inc.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
          <button
            id="theme-toggle"
            type="button"
            onClick={toggle}
            className="text-teal-100 dark:text-teal-200 hover:text-white focus:outline-none focus:ring-2 focus:ring-white rounded-lg p-2.5"
          >
            {dark ? (
              <svg
                id="theme-toggle-light-icon"
                className="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
                  clipRule="evenodd"
                />
              </svg>
            ) : (
              <svg
                id="theme-toggle-dark-icon"
                className="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
              </svg>
            )}
          </button>
          <button
            id="logout-button"
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="text-teal-100 dark:text-teal-200 hover:text-white focus:outline-none focus:ring-2 focus:ring-white rounded-lg px-3 py-2 text-sm font-medium disabled:opacity-60"
          >
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
          </div>
        </div>
      </div>
    </header>
  );
}
