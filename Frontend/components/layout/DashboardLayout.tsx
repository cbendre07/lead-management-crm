"use client";

import React, { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { ProtectedRoute } from "./ProtectedRoute";

interface DashboardLayoutProps {
  children: React.ReactNode;
  allowedRoles?: ("Admin" | "Member")[];
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  allowedRoles,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      <div className="flex h-screen w-screen overflow-hidden bg-slate-50">
        <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Navbar setMobileOpen={setMobileOpen} />
          <main className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col">
            <div className="flex-grow pb-8">
              {children}
            </div>
            <Footer />
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
};
