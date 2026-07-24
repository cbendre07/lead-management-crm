"use client";

import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { api } from "@/services/api";
import { LeadResponse, ActivityResponse } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Activity, Clock, ChevronRight } from "lucide-react";
import { toast } from "sonner";

interface AggregatedActivity extends ActivityResponse {
  leadName: string;
  leadId: string;
}

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<AggregatedActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadActivities = async () => {
      try {
        const recentLeadsRes = await api.get("/api/leads?pageSize=10");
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
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

          setActivities(sorted);
        }
      } catch (err: any) {
        console.error(err);
        toast.error("Failed to load global activities.");
      } finally {
        setIsLoading(false);
      }
    };

    loadActivities();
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

  return (
    <DashboardLayout allowedRoles={["Admin"]}>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">System Log Activities</h2>
          <p className="text-sm text-slate-500">
            A combined view of lead creation, assignment, updates, notes, and status pipelines.
          </p>
        </div>

        <Card className="shadow-sm border-slate-200">
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Activity className="h-5 w-5 text-brand-600" />
              Activity Log
            </CardTitle>
            <CardDescription>Historical logs across all system leads</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4 animate-pulse">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-16 rounded bg-slate-100" />
                ))}
              </div>
            ) : activities.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                <Clock className="h-10 w-10 mb-2 stroke-1" />
                <p className="text-sm font-medium">No activity items logged in the system yet.</p>
              </div>
            ) : (
              <div className="relative border-l border-slate-100 pl-4 space-y-6">
                {activities.map((act) => (
                  <div key={act.id} className="relative">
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
      </div>
    </DashboardLayout>
  );
}
