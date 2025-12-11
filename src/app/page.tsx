"use client";

import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-900 to-blue-600 text-white px-6">
      <h1 className="text-5xl font-bold mb-6 text-center">
        Welcome to ReadLater
      </h1>
      <p className="text-lg mb-12 text-center max-w-lg">
        Keep all your links and articles in one secure place. Stop losing important content in chat logs or sticky notes—curate your reading list today.
      </p>
      <Link href="/auth/login">
        <button className="px-6 py-3 bg-white text-blue-900 font-semibold rounded-lg shadow-lg hover:bg-gray-100 transition">
          Get Started
        </button>
      </Link>
    </div>
  );
}
