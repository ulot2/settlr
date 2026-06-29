"use client";

import { signIn, signOut } from "next-auth/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { GoogleIcon } from "@hugeicons/core-free-icons";

interface AuthButtonsProps {
  className?: string;
}

export function SignInButton({ className = "" }: AuthButtonsProps) {
  return (
    <button
      onClick={() => signIn("google")}
      className={`flex items-center justify-center space-x-2.5 px-5 py-2.5 rounded-lg text-xs font-bold transition-all active:scale-[0.97] ${className}`}
    >
      <HugeiconsIcon icon={GoogleIcon} size={16} />
      <span>Sign in with Google</span>
    </button>
  );
}

export function SignOutButton({ className = "" }: AuthButtonsProps) {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className={`flex items-center justify-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-[0.97] ${className}`}
    >
      <span>Sign Out</span>
    </button>
  );
}
