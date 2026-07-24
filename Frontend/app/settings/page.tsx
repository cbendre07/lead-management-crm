"use client";

import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Settings, Shield, Mail, Key } from "lucide-react";

export default function SettingsPage() {
  const { user } = useAuth();

  return (
    <DashboardLayout allowedRoles={["Admin"]}>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Admin Settings</h2>
          <p className="text-sm text-slate-500">
            Configure CRM dashboard preferences, profiles, and backend API credentials.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* User Profile Info Card */}
          <Card className="shadow-sm border-slate-200">
            <CardHeader>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Shield className="h-5 w-5 text-brand-600" />
                Profile Information
              </CardTitle>
              <CardDescription>Your current administrative session details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" />
                  Email
                </span>
                <span className="text-xs text-slate-800 font-medium">{user?.email}</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                  <Key className="h-3.5 w-3.5" />
                  Account Role
                </span>
                <span className="inline-flex items-center rounded bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-brand-800">
                  {user?.role}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* CRM Info Card */}
          <Card className="shadow-sm border-slate-200">
            <CardHeader>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Settings className="h-5 w-5 text-brand-600" />
                System Information
              </CardTitle>
              <CardDescription>CRM Client metadata details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-semibold text-slate-500">Framework</span>
                <span className="text-xs text-slate-800 font-medium">Next.js 16 (App Router)</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-semibold text-slate-500">Styling Config</span>
                <span className="text-xs text-slate-800 font-medium">Tailwind CSS v4 + shadcn/ui</span>
              </div>
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-semibold text-slate-500">Backend API</span>
                <span className="text-xs text-slate-800 font-medium">ASP.NET Core Web API (EF Core)</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
