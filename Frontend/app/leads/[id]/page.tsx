"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { api } from "@/services/api";
import { LeadResponse, NoteResponse, ActivityResponse, UserResponse } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { 
  ArrowLeft, 
  Briefcase, 
  Mail, 
  Phone, 
  Building2, 
  FileText, 
  Clock, 
  CheckCircle2, 
  Activity, 
  Plus, 
  User, 
  Shield 
} from "lucide-react";

export default function LeadDetailsPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === "Admin";

  const [lead, setLead] = useState<LeadResponse | null>(null);
  const [notes, setNotes] = useState<NoteResponse[]>([]);
  const [activities, setActivities] = useState<ActivityResponse[]>([]);
  const [users, setUsers] = useState<UserResponse[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [newNote, setNewNote] = useState("");
  const [noteLoading, setNoteLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [assignLoading, setAssignLoading] = useState(false);

  const LEAD_STATUSES = ["New", "Contacted", "Qualified", "Proposal Sent", "Won", "Lost"];

  // Fetch full lead data, notes, activities, and users list
  const loadLeadData = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch Lead Info
      const leadRes = await api.get(`/api/leads/${id}`);
      setLead(leadRes.data);

      // 2. Fetch Notes
      const notesRes = await api.get(`/api/leads/${id}/notes`);
      // Sort newest first
      const sortedNotes = (notesRes.data || []).sort(
        (a: NoteResponse, b: NoteResponse) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setNotes(sortedNotes);

      // 3. Fetch Activities
      const actRes = await api.get(`/api/leads/${id}/activities`);
      setActivities(actRes.data || []);

      // 4. Fetch Users (Admin Only)
      if (isAdmin) {
        const usersRes = await api.get("/api/users");
        setUsers(usersRes.data || []);
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to retrieve lead file or unauthorized.");
      router.push("/leads");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLeadData();
  }, [id, isAdmin]);

  // Handle Note Submission
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setNoteLoading(true);
    try {
      const res = await api.post(`/api/leads/${id}/notes`, { note: newNote.trim() });
      toast.success("Note added successfully.");
      
      // Update local notes state (prepend newest note)
      setNotes((prev) => [res.data, ...prev]);
      setNewNote("");

      // Refresh activity timeline
      const actRes = await api.get(`/api/leads/${id}/activities`);
      setActivities(actRes.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to add note.");
    } finally {
      setNoteLoading(false);
    }
  };

  // Change status inline
  const handleStatusChange = async (newStatus: string) => {
    setStatusLoading(true);
    try {
      await api.patch(`/api/leads/${id}/status`, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      
      if (lead) {
        setLead({ ...lead, status: newStatus });
      }
      
      // Refresh activity timeline
      const actRes = await api.get(`/api/leads/${id}/activities`);
      setActivities(actRes.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to change status.");
    } finally {
      setStatusLoading(false);
    }
  };

  // Assign user inline
  const handleAssignUser = async (newUserId: string) => {
    setAssignLoading(true);
    try {
      await api.patch(`/api/leads/${id}/assign`, { assignedUserId: newUserId });
      toast.success("Lead assignment updated.");
      
      if (lead) {
        setLead({ ...lead, assignedUserId: newUserId });
      }

      // Refresh activity timeline
      const actRes = await api.get(`/api/leads/${id}/activities`);
      setActivities(actRes.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update assignment.");
    } finally {
      setAssignLoading(false);
    }
  };

  // Resolve user display names
  const getUserName = (userId: string) => {
    if (userId === currentUser?.id) return "You";
    const matched = users.find((x) => x.id === userId);
    return matched ? matched.fullName : "Team Member";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "New": return "bg-yellow-50 text-yellow-800 border-yellow-200";
      case "Contacted": return "bg-blue-50 text-blue-800 border-blue-200";
      case "Qualified": return "bg-purple-50 text-purple-800 border-purple-200";
      case "Proposal Sent": return "bg-indigo-50 text-indigo-800 border-indigo-200";
      case "Won": return "bg-green-50 text-green-800 border-green-200";
      case "Lost": return "bg-red-50 text-red-800 border-red-200";
      default: return "bg-slate-50 text-slate-800 border-slate-200";
    }
  };

  const formatTimestamp = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6 animate-pulse">
          <div className="h-6 w-32 rounded bg-slate-200" />
          <div className="h-20 rounded bg-slate-200" />
          <div className="grid gap-6 md:grid-cols-3">
            <div className="h-[300px] rounded bg-slate-200 col-span-2" />
            <div className="h-[300px] rounded bg-slate-200" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!lead) return null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Back Link */}
        <div>
          <button
            onClick={() => router.push("/leads")}
            className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-800 cursor-pointer transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Leads
          </button>
        </div>

        {/* Lead Identity Summary */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between bg-white border border-border rounded-lg p-6 shadow-sm gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {lead.firstName} {lead.lastName || ""}
              </h2>
              <span className="text-xs text-slate-500 font-medium">
                Created: {new Date(lead.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Status Selector */}
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Status</span>
              <select
                value={lead.status}
                disabled={statusLoading}
                onChange={(e) => handleStatusChange(e.target.value)}
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer transition-colors ${getStatusColor(
                  lead.status
                )}`}
              >
                {LEAD_STATUSES.map((st) => (
                  <option key={st} value={st} className="bg-white text-slate-800">
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {/* Assign User Selector (Admin only) */}
            {isAdmin && (
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Assignee</span>
                <select
                  value={lead.assignedUserId || ""}
                  disabled={assignLoading}
                  onChange={(e) => handleAssignUser(e.target.value)}
                  className="flex h-8 rounded-md border border-input bg-white px-2.5 py-1 text-xs shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-slate-700 cursor-pointer"
                >
                  <option value="">Select Assignee...</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.fullName}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Details and Activity Sections */}
        <div className="grid gap-6 md:grid-cols-3">
          {/* Main Info & Notes column */}
          <div className="md:col-span-2 space-y-6">
            {/* Details Card */}
            <Card className="shadow-sm border-slate-200">
              <CardHeader>
                <CardTitle className="text-base font-bold">Contact Details</CardTitle>
                <CardDescription>Prospect business and communication profiles</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Email</span>
                    <span className="text-sm font-medium text-slate-800">{lead.email}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-slate-400" />
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Phone</span>
                    <span className="text-sm font-medium text-slate-800">
                      {lead.phone || <span className="text-slate-300">Not provided</span>}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Building2 className="h-4 w-4 text-slate-400" />
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Company</span>
                    <span className="text-sm font-medium text-slate-800">
                      {lead.company || <span className="text-slate-300">Not provided</span>}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 sm:col-span-2 border-t border-slate-100 pt-3 mt-1">
                  <FileText className="h-4 w-4 text-slate-400 mt-1" />
                  <div className="flex-1">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Message Detail</span>
                    <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 border border-slate-100 p-3 rounded mt-1">
                      {lead.message || <span className="text-slate-300 italic">No message provided.</span>}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Notes Section Card */}
            <Card className="shadow-sm border-slate-200">
              <CardHeader>
                <CardTitle className="text-base font-bold">Communication Notes</CardTitle>
                <CardDescription>Record internal notes and customer interactions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Note Creation Form */}
                <form onSubmit={handleAddNote} className="space-y-3">
                  <textarea
                    rows={3}
                    placeholder="Enter notes about phone calls, emails or negotiations..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    className="flex w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-slate-800"
                  />
                  <div className="flex justify-end">
                    <Button type="submit" disabled={!newNote.trim()} isLoading={noteLoading} className="cursor-pointer font-semibold gap-1.5 shadow-sm">
                      <Plus className="h-4 w-4" />
                      Add Note
                    </Button>
                  </div>
                </form>

                {/* Notes List */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">History</h4>
                  {notes.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-4">No notes recorded yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {notes.map((note) => (
                        <div key={note.id} className="rounded-lg border border-slate-100 bg-slate-50/50 p-4 space-y-1.5 shadow-sm">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-700 flex items-center gap-1">
                              <User className="h-3.5 w-3.5 text-slate-400" />
                              {getUserName(note.createdByUserId)}
                            </span>
                            <span className="text-slate-400 font-medium flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatTimestamp(note.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                            {note.note}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Activity Timeline Column */}
          <div className="space-y-6">
            <Card className="shadow-sm border-slate-200">
              <CardHeader>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Activity className="h-5 w-5 text-brand-600" />
                  Activity Timeline
                </CardTitle>
                <CardDescription>Chronological events log</CardDescription>
              </CardHeader>
              <CardContent>
                {activities.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">No activity logged.</p>
                ) : (
                  <div className="relative border-l border-slate-100 pl-4 space-y-5">
                    {activities.map((act) => (
                      <div key={act.id} className="relative">
                        <span className="absolute -left-[21px] top-1 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-brand-500 ring-4 ring-white" />
                        <div className="space-y-0.5">
                          <span className="text-xs font-semibold text-slate-800 flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5 text-brand-600" />
                            {act.action}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium block">
                            {formatTimestamp(act.createdAt)}
                          </span>
                          {act.description && (
                            <p className="text-xs text-slate-500 pt-0.5">{act.description}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
