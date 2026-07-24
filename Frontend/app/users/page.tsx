"use client";

import React, { useEffect, useState, useMemo } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { api } from "@/services/api";
import { UserResponse } from "@/types";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Card, CardContent } from "@/components/ui/Card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { Search, Plus, Edit2, Trash2, Shield, User, Mail, Calendar, FolderOpen } from "lucide-react";

// User schemas
const createUserSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").max(100, "Under 100 characters"),
  email: z.string().email("Invalid email address").max(150, "Under 150 characters"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["Admin", "Member"]),
});

const updateUserSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").max(100, "Under 100 characters"),
  email: z.string().email("Invalid email address").max(150, "Under 150 characters"),
  password: z.string().min(8, "Password must be at least 8 characters").optional().or(z.literal("")),
  role: z.enum(["Admin", "Member"]),
});

type CreateUserValues = z.infer<typeof createUserSchema>;
type UpdateUserValues = z.infer<typeof updateUserSchema>;

export default function UsersPage() {
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserResponse | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Forms setup
  const createForm = useForm<CreateUserValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { fullName: "", email: "", password: "", role: "Member" },
  });

  const editForm = useForm<UpdateUserValues>({
    resolver: zodResolver(updateUserSchema),
  });

  // Fetch users list
  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await api.get("/api/users");
      setUsers(res.data || []);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load user accounts list.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Client-side search filtering
  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return users;
    return users.filter(
      (u) =>
        u.fullName.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query)
    );
  }, [users, searchQuery]);

  // Create User Action
  const handleCreateSubmit = async (data: CreateUserValues) => {
    setActionLoading(true);
    try {
      await api.post("/api/users", {
        fullName: data.fullName.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
        role: data.role,
      });
      toast.success("User account registered successfully.");
      setIsCreateOpen(false);
      createForm.reset();
      fetchUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create user. Email may be already taken.");
    } finally {
      setActionLoading(false);
    }
  };

  // Open Edit Modal
  const openEdit = (user: UserResponse) => {
    setSelectedUser(user);
    editForm.reset({
      fullName: user.fullName,
      email: user.email,
      password: "",
      role: user.role,
    });
    setIsEditOpen(true);
  };

  // Edit User Action
  const handleEditSubmit = async (data: UpdateUserValues) => {
    if (!selectedUser) return;
    setActionLoading(true);
    try {
      const payload: any = {
        fullName: data.fullName.trim(),
        email: data.email.trim().toLowerCase(),
        role: data.role,
      };
      if (data.password) {
        payload.password = data.password;
      }
      await api.put(`/api/users/${selectedUser.id}`, payload);
      toast.success("User account profile updated.");
      setIsEditOpen(false);
      fetchUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update user.");
    } finally {
      setActionLoading(false);
    }
  };

  // Delete User Action
  const handleDeleteSubmit = async () => {
    if (!selectedUser) return;
    setActionLoading(true);
    try {
      await api.delete(`/api/users/${selectedUser.id}`);
      toast.success("User account deactivated and deleted.");
      setIsDeleteOpen(false);
      fetchUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to delete user.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <DashboardLayout allowedRoles={["Admin"]}>
      <div className="space-y-6">
        {/* Header Title Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">User Account Directory</h2>
            <p className="text-sm text-slate-500">
              Manage system permissions, register sales members, and update security credentials.
            </p>
          </div>
          <div>
            <Button onClick={() => setIsCreateOpen(true)} className="w-full sm:w-auto cursor-pointer font-semibold gap-1.5 shadow-sm">
              <Plus className="h-4 w-4" />
              Register User
            </Button>
          </div>
        </div>

        {/* Search Bar Widget */}
        <Card className="shadow-sm border-slate-200 bg-white">
          <CardContent className="p-4 sm:p-6">
            <div className="relative max-w-md">
              <Input
                placeholder="Search user by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-slate-50 border-slate-200"
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card className="shadow-sm border-slate-200 overflow-hidden bg-white">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8 space-y-4 animate-pulse">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-10 rounded bg-slate-100" />
                ))}
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                <FolderOpen className="h-12 w-12 mb-2 stroke-1" />
                <p className="text-sm font-semibold">No users matching selection.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm text-slate-500">
                  <thead className="bg-slate-50 border-b border-border text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-6">Name</th>
                      <th className="py-3.5 px-6">Email</th>
                      <th className="py-3.5 px-6">Role</th>
                      <th className="py-3.5 px-6 hidden md:table-cell">Created</th>
                      <th className="py-3.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-white text-slate-700">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                        {/* Name */}
                        <td className="py-4 px-6 font-semibold text-slate-900 flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                            {u.role === "Admin" ? <Shield className="h-4 w-4" /> : <User className="h-4 w-4" />}
                          </div>
                          {u.fullName}
                        </td>

                        {/* Email */}
                        <td className="py-4 px-6 text-slate-600">
                          <span className="flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5 text-slate-400" />
                            {u.email}
                          </span>
                        </td>

                        {/* Role Badge */}
                        <td className="py-4 px-6">
                          {u.role === "Admin" ? (
                            <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-xs font-semibold text-brand-700 border border-blue-200">
                              Admin
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 border border-slate-200">
                              Member
                            </span>
                          )}
                        </td>

                        {/* Created Date */}
                        <td className="py-4 px-6 hidden md:table-cell text-xs text-slate-400 font-medium">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {new Date(u.createdAt).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => openEdit(u)}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                              title="Edit user info"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedUser(u);
                                setIsDeleteOpen(true);
                              }}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-red-100 bg-white text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              title="Delete user"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* MODAL: CREATE USER */}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Register User Account</DialogTitle>
              <DialogDescription>
                Create a new login profile for a sales team member or admin.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={createForm.handleSubmit(handleCreateSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="new_fullName">Full Name *</Label>
                <Input
                  id="new_fullName"
                  placeholder="John Doe"
                  error={!!createForm.formState.errors.fullName}
                  {...createForm.register("fullName")}
                />
                {createForm.formState.errors.fullName && (
                  <p className="text-xs text-destructive">
                    {createForm.formState.errors.fullName.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="new_email">Email Address *</Label>
                <Input
                  id="new_email"
                  type="email"
                  placeholder="john.doe@example.com"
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
                <Label htmlFor="new_password">Password *</Label>
                <Input
                  id="new_password"
                  type="password"
                  placeholder="•••••••• (min 8 chars)"
                  error={!!createForm.formState.errors.password}
                  {...createForm.register("password")}
                />
                {createForm.formState.errors.password && (
                  <p className="text-xs text-destructive">
                    {createForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="new_role">User Role *</Label>
                <select
                  id="new_role"
                  className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-slate-700"
                  {...createForm.register("role")}
                >
                  <option value="Member">Member</option>
                  <option value="Admin">Admin</option>
                </select>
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
                  Create User
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* MODAL: EDIT USER */}
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit User Profile</DialogTitle>
              <DialogDescription>
                Modify profile properties or update the password for this user.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={editForm.handleSubmit(handleEditSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit_fullName">Full Name *</Label>
                <Input
                  id="edit_fullName"
                  error={!!editForm.formState.errors.fullName}
                  {...editForm.register("fullName")}
                />
                {editForm.formState.errors.fullName && (
                  <p className="text-xs text-destructive">
                    {editForm.formState.errors.fullName.message}
                  </p>
                )}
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
                <Label htmlFor="edit_password">Password</Label>
                <Input
                  id="edit_password"
                  type="password"
                  placeholder="•••••••• (leave blank to keep unchanged)"
                  error={!!editForm.formState.errors.password}
                  {...editForm.register("password")}
                />
                {editForm.formState.errors.password && (
                  <p className="text-xs text-destructive">
                    {editForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit_role">User Role *</Label>
                <select
                  id="edit_role"
                  className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-slate-700"
                  {...editForm.register("role")}
                >
                  <option value="Member">Member</option>
                  <option value="Admin">Admin</option>
                </select>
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

        {/* MODAL: DELETE CONFIRMATION */}
        <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle className="text-red-600">Delete User Account</DialogTitle>
              <DialogDescription>
                Are you sure you want to permanently delete{" "}
                <span className="font-semibold text-slate-800">
                  {selectedUser?.fullName}
                </span>
                ? This action will disable their credentials and access privileges.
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
                Delete Account
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
