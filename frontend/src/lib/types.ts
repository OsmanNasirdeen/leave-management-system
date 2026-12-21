export type Role = "employee" | "admin";
export type LeaveStatus = "pending" | "approved" | "rejected" | "cancelled";

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  created_at: string;
}

export interface LeaveType {
  id: number;
  name: string;
  annual_days: number;
  created_at: string;
  updated_at: string;
}

export interface LeaveBalance {
  id: number;
  year: number;
  remaining_days: number;
  leave_type: LeaveType;
}

export interface LeaveRequest {
  id: number;
  employee: User;
  leave_type: LeaveType;
  start_date: string;
  end_date: string;
  duration_days: number;
  reason: string;
  status: LeaveStatus;
  created_at: string;
  updated_at: string;
}

export interface Resource<T> {
  data: T;
  message?: string;
}

export interface Collection<T> {
  data: T[];
}

export interface Paginated<T> extends Collection<T> {
  links: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  meta: {
    current_page: number;
    from: number | null;
    last_page: number;
    per_page: number;
    to: number | null;
    total: number;
  };
}

export interface AuthResponse {
  message: string;
  data: User;
}

export interface LaravelErrorBody {
  message?: string;
  errors?: Record<string, string[]>;
}
