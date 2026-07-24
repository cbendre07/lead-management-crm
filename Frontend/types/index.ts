export interface UserResponse {
  id: string;
  fullName: string;
  email: string;
  role: "Admin" | "Member";
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  token: string;
  expiresAt: string;
  userId: string;
  email: string;
  role: "Admin" | "Member";
}

export interface LeadResponse {
  id: string;
  firstName: string;
  lastName?: string;
  email: string;
  phone?: string;
  company?: string;
  message?: string;
  status: string;
  assignedUserId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NoteResponse {
  id: string;
  note: string;
  createdByUserId: string;
  createdAt: string;
}

export interface ActivityResponse {
  id: string;
  action: string;
  description?: string;
  performedByUserId: string;
  createdAt: string;
}

export interface PagedResponse<T> {
  totalRecords: number;
  currentPage: number;
  pageSize: number;
  totalPages: number;
  data: T[];
}

export interface LeadFilter {
  page?: number;
  pageSize?: number;
  status?: string;
  assignedUserId?: string;
  search?: string;
}
