"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import { Menu, ShieldCheck, User } from "lucide-react";

interface NavbarProps {
  setMobileOpen: (open: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ setMobileOpen }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === "Admin";

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <header className="flex h-16 w-full items-center justify-between border-b border-border bg-white px-6 shadow-sm">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setMobileOpen(true)}
          className="rounded-md p-2 text-slate-500 hover:bg-slate-100 lg:hidden cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-sm font-medium text-slate-500 hidden sm:block">
          {getGreeting()}, <span className="font-semibold text-slate-800">{user?.email?.split("@")[0]}</span>
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          {isAdmin ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-brand-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Portal
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
              <User className="h-3.5 w-3.5" />
              Member Portal
            </span>
          )}
        </div>
      </div>
    </header>
  );
};
