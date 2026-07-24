"use client";

import React, { useEffect, useState, useMemo } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/services/api";
import { LeadResponse, UserResponse } from "@/types";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import {
  Search,
  Filter,
  ArrowUpDown,
  Plus,
  Edit2,
  Trash2,
  UserPlus,
  Eye,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  FolderOpen
} from "lucide-react";

// Lead validation schema
const leadSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(100, "Under 100 characters"),
  lastName: z.string().max(100, "Under 100 characters").optional().or(z.literal("")),
  email: z.string().email("Invalid email").min(1, "Email is required"),
  phone: z.string().max(20, "Under 20 characters").optional().or(z.literal("")),
  company: z.string().max(150, "Under 150 characters").optional().or(z.literal("")),
  message: z.string().optional().or(z.literal("")),
});

type LeadFormValues = z.infer<typeof leadSchema>;

const LEAD_STATUSES = ["New", "Contacted", "Qualified", "Proposal Sent", "Won", "Lost"];

export default function LeadsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "Admin";

  // Data states
  const [leads, setLeads] = useState<LeadResponse[]>([]);
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // Filter and Query states
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [assignedFilter, setAssignedFilter] = useState("");
  const [sortField, setSortField] = useState<keyof LeadResponse>("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<LeadResponse | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Forms setup
  const createForm = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: { firstName: "", lastName: "", email: "", phone: "", company: "", message: "" },
  });

  const editForm = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
  });

  const [assignUserSelection, setAssignUserSelection] = useState("");

  // Load user database list (Admin only)
  useEffect(() => {
    const fetchUsers = async () => {
      if (!isAdmin) return;
      try {
        const res = await api.get("/api/users");
        setUsers(res.data || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchUsers();
  }, [isAdmin]);

  // Load leads with filters & pagination
  const fetchLeads = async () => {
    setIsLoading(true);
    try {
      const params: any = {
        page,
        pageSize,
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        assignedUserId: assignedFilter || undefined,
      };

      const res = await api.get("/api/leads", { params });
      setLeads(res.data.data || []);
      setTotalRecords(res.data.totalRecords || 0);
      setTotalPages(res.data.totalPages || 1);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load leads list.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [page, statusFilter, assignedFilter]);

  // Handle manual Search trigger
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchLeads();
  };

  // Client-side sorting on leads retrieved
  const sortedLeads = useMemo(() => {
    const sorted = [...leads];
    sorted.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      // Handle nulls
      if (valA === undefined || valA === null) return sortDirection === "asc" ? -1 : 1;
      if (valB === undefined || valB === null) return sortDirection === "asc" ? 1 : -1;

      if (typeof valA === "string" && typeof valB === "string") {
        return sortDirection === "asc"
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      }

      // Default date comparison or standard comparison
      return sortDirection === "asc"
        ? new Date(valA as string).getTime() - new Date(valB as string).getTime()
        : new Date(valB as string).getTime() - new Date(valA as string).getTime();
    });
    return sorted;
  }, [leads, sortField, sortDirection]);

  const toggleSort = (field: keyof LeadResponse) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Create Lead action
  const handleCreateSubmit = async (data: LeadFormValues) => {
    setActionLoading(true);
    try {
      const payload = {
        firstName: data.firstName.trim(),
        lastName: data.lastName?.trim() || null,
        email: data.email.trim().toLowerCase(),
        phone: data.phone?.trim() || null,
        company: data.company?.trim() || null,
        message: data.message?.trim() || null,
      };
      await api.post("/api/leads", payload);
      toast.success("Lead created successfully!");
      setIsCreateOpen(false);
      createForm.reset();
      fetchLeads();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create lead.");
    } finally {
      setActionLoading(false);
    }
  };

  // Open Edit modal
  const openEdit = (lead: LeadResponse) => {
    setSelectedLead(lead);
    editForm.reset({
      firstName: lead.firstName,
      lastName: lead.lastName || "",
      email: lead.email,
      phone: lead.phone || "",
      company: lead.company || "",
      message: lead.message || "",
    });
    setIsEditOpen(true);
  };

  // Edit Lead action
  const handleEditSubmit = async (data: LeadFormValues) => {
    if (!selectedLead) return;
    setActionLoading(true);
    try {
      const payload = {
        firstName: data.firstName.trim(),
        lastName: data.lastName?.trim() || null,
        email: data.email.trim().toLowerCase(),
        phone: data.phone?.trim() || null,
        company: data.company?.trim() || null,
        message: data.message?.trim() || null,
      };
      await api.put(`/api/leads/${selectedLead.id}`, payload);
      toast.success("Lead details updated.");
      setIsEditOpen(false);
      fetchLeads();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update lead.");
    } finally {
      setActionLoading(false);
    }
  };

  // Delete Lead action
  const handleDeleteSubmit = async () => {
    if (!selectedLead) return;
    setActionLoading(true);
    try {
      await api.delete(`/api/leads/${selectedLead.id}`);
      toast.success("Lead deleted successfully.");
      setIsDeleteOpen(false);
      fetchLeads();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to delete lead.");
    } finally {
      setActionLoading(false);
    }
  };

  // Quick Change Status
  const handleStatusChange = async (leadId: string, newStatus: string) => {
    try {
      await api.patch(`/api/leads/${leadId}/status`, { status: newStatus });
      toast.success("Status updated successfully.");
      fetchLeads();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to change status.");
    }
  };

  // Open Assign User modal
  const openAssign = (lead: LeadResponse) => {
    setSelectedLead(lead);
    setAssignUserSelection(lead.assignedUserId || "");
    setIsAssignOpen(true);
  };

  // Assign Lead action
  const handleAssignSubmit = async () => {
    if (!selectedLead || !assignUserSelection) return;
    setActionLoading(true);
    try {
      await api.patch(`/api/leads/${selectedLead.id}/assign`, {
        assignedUserId: assignUserSelection,
      });
      toast.success("Lead assigned successfully.");
      setIsAssignOpen(false);
      fetchLeads();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to assign lead.");
    } finally {
      setActionLoading(false);
    }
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

  const getUserName = (userId?: string) => {
    if (!userId) return "Unassigned";
    const u = users.find((x) => x.id === userId);
    return u ? u.fullName : "User";
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header Title Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {isAdmin ? "Database Leads Pipeline" : "My Assigned Leads"}
            </h2>
            <p className="text-sm text-slate-500">
              Review prospects, update statuses, assign members, and record timelines.
            </p>
          </div>
          <div>
            <Button onClick={() => setIsCreateOpen(true)} className="w-full sm:w-auto cursor-pointer font-semibold gap-1.5 shadow-sm">
              <Plus className="h-4 w-4" />
              Create Lead
            </Button>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <Card className="shadow-sm border-slate-200 bg-white">
          <CardContent className="p-4 sm:p-6">
            <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row md:items-end gap-4">
              {/* Search */}
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="searchBar">Search Leads</Label>
                <div className="relative">
                  <Input
                    id="searchBar"
                    placeholder="Search by name, email, company..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 bg-slate-50 border-slate-200"
                  />
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              {/* Status Filter */}
              <div className="w-full md:w-48 space-y-1.5">
                <Label htmlFor="statusFilter">Status</Label>
                <select
                  id="statusFilter"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  className="flex h-9 w-full rounded-md border border-input bg-slate-50 px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-slate-700"
                >
                  <option value="">All Statuses</option>
                  {LEAD_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              {/* Assigned User Filter (Admin Only) */}
              {isAdmin && (
                <div className="w-full md:w-56 space-y-1.5">
                  <Label htmlFor="assignedFilter">Assigned To</Label>
                  <select
                    id="assignedFilter"
                    value={assignedFilter}
                    onChange={(e) => {
                      setAssignedFilter(e.target.value);
                      setPage(1);
                    }}
                    className="flex h-9 w-full rounded-md border border-input bg-slate-50 px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-slate-700"
                  >
                    <option value="">All Members</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.fullName}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Buttons */}
              <div className="flex gap-2 w-full md:w-auto">
                <Button type="submit" variant="secondary" className="flex-1 md:flex-initial cursor-pointer">
                  Search
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("");
                    setAssignedFilter("");
                    setPage(1);
                    setTimeout(fetchLeads, 0);
                  }}
                  className="cursor-pointer"
                >
                  Reset
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Leads Table Container */}
        <Card className="shadow-sm border-slate-200 overflow-hidden">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8 space-y-4 animate-pulse">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-10 rounded bg-slate-100" />
                ))}
              </div>
            ) : sortedLeads.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                <FolderOpen className="h-12 w-12 mb-2 stroke-1" />
                <p className="text-sm font-semibold">No prospects matching selection.</p>
                <p className="text-xs">Create a lead or adjust filter parameters to view items.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm text-slate-500">
                  <thead className="bg-slate-50 border-b border-border text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-4">
                        <button
                          onClick={() => toggleSort("firstName")}
                          className="flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                        >
                          Name <ArrowUpDown className="h-3 w-3" />
                        </button>
                      </th>
                      <th className="py-3.5 px-4 hidden md:table-cell">Company</th>
                      <th className="py-3.5 px-4 hidden lg:table-cell">Contact</th>
                      <th className="py-3.5 px-4">
                        <button
                          onClick={() => toggleSort("status")}
                          className="flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                        >
                          Status <ArrowUpDown className="h-3 w-3" />
                        </button>
                      </th>
                      {isAdmin && <th className="py-3.5 px-4">Assigned To</th>}
                      <th className="py-3.5 px-4 hidden xl:table-cell">
                        <button
                          onClick={() => toggleSort("createdAt")}
                          className="flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                        >
                          Created <ArrowUpDown className="h-3 w-3" />
                        </button>
                      </th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-white text-slate-700">
                    {sortedLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors">
                        {/* Name */}
                        <td className="py-4 px-4 font-semibold text-slate-900">
                          {lead.firstName} {lead.lastName || ""}
                          <span className="block text-xs font-normal text-slate-500 lg:hidden mt-0.5">
                            {lead.email}
                          </span>
                        </td>

                        {/* Company */}
                        <td className="py-4 px-4 hidden md:table-cell text-slate-600">
                          {lead.company || <span className="text-slate-300">-</span>}
                        </td>

                        {/* Contact */}
                        <td className="py-4 px-4 hidden lg:table-cell text-slate-500">
                          <div>{lead.email}</div>
                          {lead.phone && <div className="text-xs text-slate-400">{lead.phone}</div>}
                        </td>

                        {/* Status dropdown/badge */}
                        <td className="py-4 px-4">
                          <select
                            value={lead.status}
                            onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer transition-colors ${getStatusColor(
                              lead.status
                            )}`}
                          >
                            {LEAD_STATUSES.map((st) => (
                              <option key={st} value={st} className="bg-white text-slate-800">
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>

                        {/* Assigned To (Admin only) */}
                        {isAdmin && (
                          <td className="py-4 px-4">
                            <button
                              onClick={() => openAssign(lead)}
                              className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-brand-600 hover:underline font-medium cursor-pointer"
                            >
                              <UserPlus className="h-3 w-3" />
                              {getUserName(lead.assignedUserId)}
                            </button>
                          </td>
                        )}

                        {/* Created At */}
                        <td className="py-4 px-4 hidden xl:table-cell text-xs text-slate-400 font-medium">
                          {new Date(lead.createdAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <a
                              href={`/leads/${lead.id}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                              title="View details"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </a>
                            <button
                              onClick={() => openEdit(lead)}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                              title="Edit lead"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            {isAdmin && (
                              <button
                                onClick={() => {
                                  setSelectedLead(lead);
                                  setIsDeleteOpen(true);
                                }}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-red-100 bg-white text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                title="Delete lead"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-border px-4 py-4 sm:px-6">
                <div className="flex flex-1 justify-between sm:hidden">
                  <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="cursor-pointer"
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="cursor-pointer"
                  >
                    Next
                  </Button>
                </div>
                <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs text-slate-500">
                      Showing page <span className="font-semibold text-slate-800">{page}</span> of{" "}
                      <span className="font-semibold text-slate-800">{totalPages}</span> (
                      <span className="font-semibold text-slate-800">{totalRecords}</span> total results)
                    </p>
                  </div>
                  <div>
                    <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm bg-white border border-slate-200">
                      <button
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="relative inline-flex items-center rounded-l-md px-2 py-2 text-slate-400 hover:bg-slate-50 focus:z-20 disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      {[...Array(totalPages)].map((_, idx) => {
                        const pageNum = idx + 1;
                        const isCurrent = pageNum === page;
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setPage(pageNum)}
                            className={`relative inline-flex items-center px-4 py-2 text-xs font-semibold focus:z-20 cursor-pointer ${
                              isCurrent
                                ? "z-10 bg-brand-600 text-white"
                                : "text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      <button
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="relative inline-flex items-center rounded-r-md px-2 py-2 text-slate-400 hover:bg-slate-50 focus:z-20 disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* MODAL: CREATE LEAD */}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Lead</DialogTitle>
              <DialogDescription>
                Register a new sales prospect directly into the database.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={createForm.handleSubmit(handleCreateSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="new_firstName">First Name *</Label>
                  <Input
                    id="new_firstName"
                    placeholder="Jane"
                    error={!!createForm.formState.errors.firstName}
                    {...createForm.register("firstName")}
                  />
                  {createForm.formState.errors.firstName && (
                    <p className="text-xs text-destructive">
                      {createForm.formState.errors.firstName.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new_lastName">Last Name</Label>
                  <Input
                    id="new_lastName"
                    placeholder="Smith"
                    {...createForm.register("lastName")}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="new_email">Email Address *</Label>
                <Input
                  id="new_email"
                  type="email"
                  placeholder="jane.smith@example.com"
                  error={!!createForm.formState.errors.email}
                  {...createForm.register("email")}
                />
                {createForm.formState.errors.email && (
                  <p className="text-xs text-destructive">
                    {createForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="new_phone">Phone Number</Label>
                <Input
                  id="new_phone"
                  placeholder="+1 (555) 123-4567"
                  {...createForm.register("phone")}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="new_company">Company</Label>
                <Input
                  id="new_company"
                  placeholder="Innovate LLC"
                  {...createForm.register("company")}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="new_message">Notes / Messages</Label>
                <textarea
                  id="new_message"
                  rows={3}
                  placeholder="Prospect notes..."
                  className="flex w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  {...createForm.register("message")}
                />
              </div>

              <DialogFooter className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateOpen(false)}
                  className="cursor-pointer"
                >
                  Cancel
                </Button>
                <Button type="submit" className="cursor-pointer font-semibold" isLoading={actionLoading}>
                  Create Prospect
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* MODAL: EDIT LEAD */}
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Lead Details</DialogTitle>
              <DialogDescription>
                Modify profile parameters for this prospect.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={editForm.handleSubmit(handleEditSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit_firstName">First Name *</Label>
                  <Input
                    id="edit_firstName"
                    error={!!editForm.formState.errors.firstName}
                    {...editForm.register("firstName")}
                  />
                  {editForm.formState.errors.firstName && (
                    <p className="text-xs text-destructive">
                      {editForm.formState.errors.firstName.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit_lastName">Last Name</Label>
                  <Input id="edit_lastName" {...editForm.register("lastName")} />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit_email">Email Address *</Label>
                <Input
                  id="edit_email"
                  type="email"
                  error={!!editForm.formState.errors.email}
                  {...editForm.register("email")}
                />
                {editForm.formState.errors.email && (
                  <p className="text-xs text-destructive">
                    {editForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit_phone">Phone Number</Label>
                <Input id="edit_phone" {...editForm.register("phone")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit_company">Company</Label>
                <Input id="edit_company" {...editForm.register("company")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit_message">Notes / Messages</Label>
                <textarea
                  id="edit_message"
                  rows={3}
                  className="flex w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  {...editForm.register("message")}
                />
              </div>

              <DialogFooter className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditOpen(false)}
                  className="cursor-pointer"
                >
                  Cancel
                </Button>
                <Button type="submit" className="cursor-pointer font-semibold" isLoading={actionLoading}>
                  Save Changes
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* MODAL: DELETE CONFIRMATION (Admin only) */}
        <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle className="text-red-600">Delete Prospect File</DialogTitle>
              <DialogDescription>
                Are you sure you want to permanently delete{" "}
                <span className="font-semibold text-slate-800">
                  {selectedLead?.firstName} {selectedLead?.lastName || ""}
                </span>
                ? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDeleteOpen(false)}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDeleteSubmit}
                isLoading={actionLoading}
                className="cursor-pointer font-semibold"
              >
                Delete File
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* MODAL: ASSIGN USER (Admin only) */}
        <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Assign Prospect File</DialogTitle>
              <DialogDescription>
                Assign{" "}
                <span className="font-semibold text-slate-800">
                  {selectedLead?.firstName} {selectedLead?.lastName || ""}
                </span>{" "}
                to a team member.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="assignSelection">Team Member</Label>
                <select
                  id="assignSelection"
                  value={assignUserSelection}
                  onChange={(e) => setAssignUserSelection(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-slate-700"
                >
                  <option value="">Select a user...</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.fullName} ({u.role})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAssignOpen(false)}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleAssignSubmit}
                disabled={!assignUserSelection}
                isLoading={actionLoading}
                className="cursor-pointer font-semibold"
              >
                Assign Lead
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
