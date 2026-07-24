"use client";

import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { api } from "@/services/api";
import { LeadResponse, ActivityResponse } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { 
  Users, 
  Sparkles, 
  UserCheck, 
  CheckCircle2, 
  XCircle, 
  Activity, 
  Clock, 
  RefreshCw,
  ChevronRight
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

interface DashboardStats {
  total: number;
  newLeads: number;
  qualified: number;
  won: number;
  lost: number;
}

interface AggregatedActivity extends ActivityResponse {
  leadName: string;
  leadId: string;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activities, setActivities] = useState<AggregatedActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadDashboardData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);

    try {
      // 1. Fetch counts
      const [totalRes, newRes, qualifiedRes, wonRes, lostRes] = await Promise.all([
        api.get("/api/leads?pageSize=1"),
        api.get("/api/leads?status=New&pageSize=1"),
        api.get("/api/leads?status=Qualified&pageSize=1"),
        api.get("/api/leads?status=Won&pageSize=1"),
        api.get("/api/leads?status=Lost&pageSize=1"),
      ]);

      const counts = {
        total: totalRes.data.totalRecords || 0,
        newLeads: newRes.data.totalRecords || 0,
        qualified: qualifiedRes.data.totalRecords || 0,
        won: wonRes.data.totalRecords || 0,
        lost: lostRes.data.totalRecords || 0,
      };
      setStats(counts);

      // 2. Fetch recent leads to aggregate activity timeline
      const recentLeadsRes = await api.get("/api/leads?pageSize=5");
      const leads: LeadResponse[] = recentLeadsRes.data.data || [];

      if (leads.length > 0) {
        const activityPromises = leads.map(async (lead) => {
          try {
            const actRes = await api.get(`/api/leads/${lead.id}/activities`);
            const data: ActivityResponse[] = actRes.data || [];
            return data.map((act) => ({
              ...act,
              leadName: `${lead.firstName} ${lead.lastName || ""}`.trim(),
              leadId: lead.id,
            }));
          } catch {
            return [];
          }
        });

        const allLeadActivities = await Promise.all(activityPromises);
        const flattened = allLeadActivities.flat();
        const sorted = flattened
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5);

        setActivities(sorted);
      } else {
        setActivities([]);
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load dashboard metrics.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const formatTimestamp = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "New":
        return "bg-yellow-100 text-yellow-800";
      case "Contacted":
        return "bg-blue-100 text-blue-800";
      case "Qualified":
        return "bg-purple-100 text-purple-800";
      case "Proposal Sent":
        return "bg-indigo-100 text-indigo-800";
      case "Won":
        return "bg-green-100 text-green-800";
      case "Lost":
        return "bg-red-100 text-red-800";
      default:
        return "bg-slate-100 text-slate-800";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header Title Section */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Workspace Dashboard</h2>
            <p className="text-sm text-slate-500">
              Overview of CRM status pipeline, conversions, and recent interactions.
            </p>
          </div>
          <button
            onClick={() => loadDashboardData(true)}
            disabled={isRefreshing || isLoading}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 cursor-pointer disabled:opacity-50 transition-all"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* Loading Skeletons */}
        {isLoading ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[...Array(5)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader className="pb-2">
                    <div className="h-4 w-20 rounded bg-slate-200" />
                  </CardHeader>
                  <CardContent>
                    <div className="h-8 w-16 rounded bg-slate-200" />
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="animate-pulse h-[350px]">
                <CardHeader>
                  <div className="h-4 w-32 rounded bg-slate-200 mb-2" />
                  <div className="h-3 w-48 rounded bg-slate-200" />
                </CardHeader>
                <CardContent className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-12 rounded bg-slate-100" />
                  ))}
                </CardContent>
              </Card>
            </div>
          </>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {/* Total Leads */}
              <Card className="shadow-sm border-slate-200 hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Total Leads
                  </CardTitle>
                  <Users className="h-4 w-4 text-slate-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-800">{stats?.total}</div>
                  <p className="text-[10px] text-slate-400 font-medium mt-1">All database leads</p>
                </CardContent>
              </Card>

              {/* New Leads */}
              <Card className="shadow-sm border-slate-200 hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    New Leads
                  </CardTitle>
                  <Sparkles className="h-4 w-4 text-yellow-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-800">{stats?.newLeads}</div>
                  <p className="text-[10px] text-slate-400 font-medium mt-1">Awaiting first contact</p>
                </CardContent>
              </Card>

              {/* Qualified Leads */}
              <Card className="shadow-sm border-slate-200 hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Qualified
                  </CardTitle>
                  <UserCheck className="h-4 w-4 text-purple-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-800">{stats?.qualified}</div>
                  <p className="text-[10px] text-slate-400 font-medium mt-1">Validated interest</p>
                </CardContent>
              </Card>

              {/* Won Leads */}
              <Card className="shadow-sm border-slate-200 hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Won Leads
                  </CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-800">{stats?.won}</div>
                  <p className="text-[10px] text-slate-400 font-medium mt-1">Conversions finalized</p>
                </CardContent>
              </Card>

              {/* Lost Leads */}
              <Card className="shadow-sm border-slate-200 hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Lost Leads
                  </CardTitle>
                  <XCircle className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-800">{stats?.lost}</div>
                  <p className="text-[10px] text-slate-400 font-medium mt-1">Disengaged pipelines</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity Timeline & Shortcut list */}
            <div className="grid gap-6 md:grid-cols-3">
              {/* Activity Timeline Card */}
              <Card className="col-span-2 shadow-sm border-slate-200">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-bold">Recent Activities</CardTitle>
                    <CardDescription>Chronological events across active leads</CardDescription>
                  </div>
                  <Activity className="h-4 w-4 text-brand-500" />
                </CardHeader>
                <CardContent>
                  {activities.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                      <Clock className="h-8 w-8 mb-2 stroke-1" />
                      <p className="text-sm font-medium">No recent activities found.</p>
                      <p className="text-xs">Once you perform modifications or add notes, events appear here.</p>
                    </div>
                  ) : (
                    <div className="relative border-l border-slate-100 pl-4 space-y-6">
                      {activities.map((act) => (
                        <div key={act.id} className="relative">
                          {/* Indicator Dot */}
                          <span className="absolute -left-[21px] top-1.5 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-brand-500 ring-4 ring-white" />
                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-semibold text-slate-800">
                                {act.action}
                              </span>
                              <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatTimestamp(act.createdAt)}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500">
                              {act.description || "System action logged."}
                            </p>
                            <div className="flex items-center gap-2 pt-1">
                              <span className="text-[10px] text-slate-400 font-medium">
                                Lead:
                              </span>
                              <a
                                href={`/leads/${act.leadId}`}
                                className="text-[10px] font-semibold text-brand-600 hover:underline inline-flex items-center"
                              >
                                {act.leadName}
                                <ChevronRight className="h-2.5 w-2.5" />
                              </a>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Sidebar Shortcuts / CRM Info card */}
              <Card className="shadow-sm border-slate-200">
                <CardHeader>
                  <CardTitle className="text-base font-bold">CRM Quick Actions</CardTitle>
                  <CardDescription>Shortcut widgets for daily operations</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <a
                    href="/leads"
                    className="flex items-center justify-between rounded-lg border border-slate-100 p-3 hover:bg-slate-50 transition-colors"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-slate-700">Manage Pipeline</h4>
                      <p className="text-[10px] text-slate-400">View, sort, filter, and modify client files.</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </a>

                  {user?.role === "Admin" && (
                    <a
                      href="/users"
                      className="flex items-center justify-between rounded-lg border border-slate-100 p-3 hover:bg-slate-50 transition-colors"
                    >
                      <div>
                        <h4 className="text-xs font-bold text-slate-700">User Accounts</h4>
                        <p className="text-[10px] text-slate-400">Register and configure team accounts.</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </a>
                  )}

                  <div className="rounded-lg bg-blue-50 border border-brand-100 p-4">
                    <h4 className="text-xs font-bold text-brand-700 mb-1">CRM Guide</h4>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      This panel is integrated with the .NET backend API. Changes here will immediately sync with the database repository.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
