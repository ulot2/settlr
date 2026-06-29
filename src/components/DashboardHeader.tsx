"use client";

import React from "react";
import { useSession } from "next-auth/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Search01Icon,
  FilterIcon,
  Notification01Icon,
} from "@hugeicons/core-free-icons";

export default function DashboardHeader() {
  const { data: session } = useSession();

  const userName = session?.user?.name || "User";
  const userEmail = session?.user?.email || "";
  const userImage = session?.user?.image;

  // Build initials from the user's name
  const initials = userName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="hidden lg:flex h-14 border-b border-border-custom/50 bg-surface px-6 items-center justify-between shrink-0 select-none">
      <div className="flex items-center space-x-3 w-96">
        <HugeiconsIcon
          icon={Search01Icon}
          size={16}
          className="text-text-secondary"
        />
        <input
          id="globalSearchInput"
          type="text"
          aria-label="Search clients or transactions"
          title="Search clients or transactions"
          placeholder="Search here..."
          className="w-full bg-transparent text-xs text-text-primary focus:outline-none placeholder-text-secondary"
        />
      </div>

      <div className="flex items-center space-x-5">
        <button className="flex items-center space-x-1.5 text-xs text-text-secondary hover:text-text-primary">
          <HugeiconsIcon icon={FilterIcon} size={15} />
          <span className="font-medium">Filter</span>
        </button>

        <button className="relative text-text-secondary hover:text-text-primary">
          <HugeiconsIcon icon={Notification01Icon} size={16} />
          <p className="sr-only">cancel</p>
          <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-status-unmatched"></span>
        </button>

        <div className="flex items-center space-x-2.5 pl-3 border-l border-border-custom/50">
          <div className="text-right">
            <p className="text-xs font-bold text-text-primary">
              {userName}
            </p>
            <p className="text-[9px] text-text-secondary">
              {userEmail}
            </p>
          </div>
          {userImage ? (
            <img
              src={userImage}
              alt={userName}
              className="w-7 h-7 rounded-full border border-brand/40 object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-brand/20 border border-brand/40 flex items-center justify-center text-xs font-extrabold text-brand">
              {initials}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
