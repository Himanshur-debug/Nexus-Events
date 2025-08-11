import React from "react";
import { Search } from "lucide-react";

export default function HeroSection() {
  return (
    <div className="bg-white dark:bg-gray-900">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 text-center">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          Discover, Host, and Experience{" "}
          <span className="text-indigo-600 dark:text-indigo-400">
            Events
          </span>
        </h1>
        <p className="mt-6 max-w-2xl mx-auto text-lg text-gray-600 dark:text-gray-300">
          Connect with your community—explore, organize, and join unforgettable events tailored just for you.
        </p>
        <div className="mt-8 max-w-xl mx-auto flex items-center gap-2">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search by event, artist, or city..."
              className="w-full pl-5 pr-14 py-3 rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2">
              <button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full p-2 transition-colors">
                <Search className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
