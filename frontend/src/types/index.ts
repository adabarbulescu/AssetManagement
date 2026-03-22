export type UserRole = "admin" | "manager" | "viewer";
export type AssetStatus = "active" | "inactive" | "maintenance" | "retired";
export type AssetCategory = "hardware" | "software" | "furniture" | "vehicle" | "other";

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Asset {
  id: number;
  name: string;
  description: string | null;
  category: AssetCategory;
  status: AssetStatus;
  serial_number: string | null;
  location: string | null;
  assigned_to: number | null;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: number;
  user_id: number | null;
  action: string;
  resource: string;
  resource_id: number | null;
  detail: string | null;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}
