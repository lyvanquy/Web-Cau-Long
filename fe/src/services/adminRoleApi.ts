import apiClient from './apiClient';

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
  createdAt: string;
  updatedAt: string;
}

export interface Permission {
  id: string;
  resource: string;
  action: string;
  description?: string;
}

export interface UserWithRole {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string; // legacy role
  roleId: string | null;
  roleDetails: Role | null;
  createdAt: string;
}

export interface RoleAssignmentRequest {
  roleName: string;
}

export interface UsersWithRolesResponse {
  users: UserWithRole[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export const adminRoleApi = {
  // Get all roles
  getAllRoles: async (): Promise<{ data: Role[] }> => {
    const response = await apiClient.get('/admin/roles');
    return response.data;
  },

  // Get role by ID
  getRoleById: async (roleId: string): Promise<{ data: Role }> => {
    const response = await apiClient.get(`/admin/roles/${roleId}`);
    return response.data;
  },

  // Assign role to user
  assignRoleToUser: async (userId: string, request: RoleAssignmentRequest): Promise<{ status: string; message: string }> => {
    const response = await apiClient.post(`/admin/roles/users/${userId}/role`, request);
    return response.data;
  },

  // Get user's role
  getUserRole: async (userId: string): Promise<{ data: Role }> => {
    const response = await apiClient.get(`/admin/roles/users/${userId}/role`);
    return response.data;
  },

  // Get users with roles
  getUsersWithRoles: async (params: {
    page?: number;
    limit?: number;
    role?: string;
  } = {}): Promise<{ data: UsersWithRolesResponse }> => {
    const response = await apiClient.get('/admin/roles/users-with-roles', { params });
    return response.data;
  },
};