"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  DashboardSquare01Icon,
  UserGroup02Icon,
  Invoice01Icon,
  AlertCircleIcon,
  Settings01Icon,
  HelpCircleIcon,
  Logout01Icon
} from "@hugeicons/core-free-icons";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [unmatchedCount] = useState<number>(2);
  const [isMenubarOpen, setIsMenubarOpen] = useState<boolean>(true);

  // If we are on the login page, do not render the sidebar at all
  if (pathname === "/login") {
    return null;
  }

  const handleLogout = () => {
    signOut({ callbackUrl: "/login" });
  };

  // Derive user display info from session
  const userName = session?.user?.name || session?.user?.email || "User";
  const userEmail = session?.user?.email || "";
  const businessName = session?.user?.businessName || "My Workspace";

  // Build initials from the user's name or email
  const initials = userName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const menuItems = [
    {
      name: "Dashboard",
      href: "/",
      icon: <HugeiconsIcon icon={DashboardSquare01Icon} size={15} />,
    },
    {
      name: "Clients",
      href: "/clients",
      icon: <HugeiconsIcon icon={UserGroup02Icon} size={15} />,
    },
    {
      name: "Invoices",
      href: "/invoices",
      icon: <HugeiconsIcon icon={Invoice01Icon} size={15} />,
    },
    {
      name: "Unmatched Queue",
      href: "/transactions/unmatched",
      icon: <HugeiconsIcon icon={AlertCircleIcon} size={15} />,
      badge: unmatchedCount > 0 ? unmatchedCount : undefined,
    },
  ];

  return (
    <aside className={`w-60 bg-surface border-r border-border-custom flex flex-col h-screen fixed lg:sticky top-0 left-0 z-50 text-text-secondary select-none transition-transform duration-300 ${
      isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
    }`}>
      {/* Brand Header */}
      <div className="p-5 border-b border-border-custom/50 flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-7 h-7 rounded bg-brand flex items-center justify-center text-background-custom font-extrabold text-md tracking-tight">
            S
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-text-primary">Settlr</h1>
            <p className="text-[9px] text-text-secondary uppercase tracking-widest font-bold">Payment Ops</p>
          </div>
        </div>

        {/* Close button (mobile only) */}
        <button
          onClick={onClose}
          className="lg:hidden p-1 text-text-secondary hover:text-text-primary focus:outline-none flex items-center justify-center"
          aria-label="Close Sidebar"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="hidden lg:flex items-center space-x-1.5 bg-brand/10 border border-brand/20 px-2 py-0.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse"></span>
          <span className="text-[8px] font-bold text-brand uppercase tracking-wider">Dev</span>
        </div>
      </div>

      {/* Navigation Content */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-5">
        {/* Menubar Collapsible Section */}
        <div className="space-y-1">
          <button
            onClick={() => setIsMenubarOpen(!isMenubarOpen)}
            className="w-full flex items-center justify-between px-2 py-1 text-[10px] font-bold text-text-secondary hover:text-text-primary uppercase tracking-widest text-left"
          >
            <span>Menubar</span>
            <svg
              className={`w-3.5 h-3.5 transform transition-transform duration-200 ${isMenubarOpen ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {isMenubarOpen && (
            <div className="space-y-0.5 mt-1 transition-all">
              {menuItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={onClose}
                    className={`flex items-center justify-between px-2.5 py-2 rounded-md text-xs font-semibold transition-all group ${
                      isActive
                        ? "bg-brand text-background-custom font-bold"
                        : "hover:text-text-primary hover:bg-border-custom/30"
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <span className={isActive ? "text-background-custom" : "text-text-secondary group-hover:text-text-primary"}>
                        {item.icon}
                      </span>
                      <span>{item.name}</span>
                    </div>
                    {item.badge !== undefined && (
                      <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${
                        isActive 
                          ? "bg-background-custom/10 border-background-custom/20 text-background-custom" 
                          : "bg-status-unmatched/10 border-status-unmatched/25 text-status-unmatched animate-pulse"
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* System Settings Link */}
        <div className="space-y-1">
          <p className="px-2 py-1 text-[10px] font-bold text-text-secondary uppercase tracking-widest">Configuration</p>
          <div className="space-y-0.5 mt-1">
            <div className="flex items-center space-x-2.5 px-2.5 py-2 rounded-md text-xs hover:bg-border-custom/20 hover:text-text-primary cursor-pointer">
              <HugeiconsIcon icon={Settings01Icon} size={15} />
              <span>Settings</span>
            </div>
          </div>
        </div>
      </div>

      {/* Active Workspace / Profile Badge */}
      {session?.user && (
        <div className="mx-4 mb-2 p-3 bg-background-custom/50 border border-border-custom/40 rounded-lg text-left">
          <p className="text-[9px] text-text-secondary font-bold uppercase tracking-wider">Active Workspace</p>
          <p className="text-xs font-bold text-text-primary mt-1 truncate">{businessName}</p>
          <p className="text-[10px] text-text-secondary truncate">{userEmail}</p>
        </div>
      )}

      {/* Bottom section */}
      <div className="p-4 border-t border-border-custom/50 space-y-1 bg-background-custom/25">
        <div className="flex items-center space-x-2.5 px-2.5 py-1.5 rounded-md text-xs hover:text-text-primary cursor-pointer">
          <HugeiconsIcon icon={HelpCircleIcon} size={15} />
          <span>Support</span>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-2.5 px-2.5 py-1.5 rounded-md text-xs text-status-unmatched hover:bg-status-unmatched/10 cursor-pointer text-left focus:outline-none"
        >
          <HugeiconsIcon icon={Logout01Icon} size={15} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
