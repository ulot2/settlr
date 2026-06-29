"use client";

import React, { useState } from "react";
import Sidebar from "./Sidebar";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  if (pathname === "/login") {
    return <>{children}</>;
  }

  const userName = session?.user?.name || session?.user?.email || "";
  const userImage = session?.user?.image;
  const initials =
    userName
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";

  return (
    <div className="min-h-screen bg-background-custom text-text-primary font-sans flex antialiased w-full overflow-hidden">
      {/* Backdrop for mobile sidebar */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="lg:hidden fixed inset-0 bg-background-custom/60 backdrop-blur-xs z-40 transition-opacity duration-300"
        />
      )}

      {/* Sidebar (receives open state and close trigger) */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Viewport Container */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden w-full relative">
        {/* Mobile Top Navigation Header */}
        <header className="h-14 border-b border-border-custom/50 bg-surface px-4 flex items-center justify-between lg:hidden shrink-0 select-none z-30">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 -ml-2 text-text-secondary hover:text-text-primary focus:outline-none flex items-center justify-center"
            aria-label="Open Sidebar"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded bg-brand flex items-center justify-center text-background-custom font-extrabold text-xs">
              S
            </div>
            <span className="font-bold text-xs text-text-primary">Settlr</span>
          </div>
          {userImage ? (
            <Image
              src={userImage}
              alt={userName}
              width={28}
              height={28}
              className="rounded-full border border-brand/40 object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-brand/20 border border-brand/40 flex items-center justify-center text-xs font-extrabold text-brand">
              {initials}
            </div>
          )}
        </header>

        {/* Scrollable Children/Page Content */}
        <main className="flex-1 overflow-y-auto w-full">{children}</main>
      </div>
    </div>
  );
}
