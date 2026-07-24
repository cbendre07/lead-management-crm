"use client";

import React from "react";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "sonner";

export const Providers: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <AuthProvider>
      {children}
      <Toaster position="top-right" richColors closeButton />
    </AuthProvider>
  );
};
