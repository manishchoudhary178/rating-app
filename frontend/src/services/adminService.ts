import { api } from '../lib/axios';

export interface AdminStats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
  recentActivity: Array<{
    action: string;
    time: string;
  }>;
}

export interface User {
  id: string;
  name: string;
  email: string;
  address?: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Store {
  id: string;
  name: string;
  email: string;
  address: string;
  ownerId: string;
  owner?: User;
  averageRating?: number;
  totalRatings?: number;
  createdAt: string;
  updatedAt: string;
}

export const adminService = {
  // Get dashboard statistics
  async getDashboardStats(): Promise<AdminStats> {
    const response = await api.get('/admin/dashboard/stats');
    return response.data.data;
  },

  // Get all users
  async getUsers(): Promise<User[]> {
    const response = await api.get('/admin/users');
    return response.data.data;
  },

  // Get all stores with details
  async getStores(): Promise<Store[]> {
    const response = await api.get('/admin/stores');
    return response.data.data;
  },

  // Create new user
  async createUser(userData: {
    name: string;
    email: string;
    address: string;
    password: string;
    role: string;
  }): Promise<User> {
    const response = await api.post('/admin/users', userData);
    return response.data.data;
  },

  // Create new store
  async createStore(storeData: { name: string; email: string; address: string; ownerId: string }): Promise<Store> {
    const response = await api.post('/admin/stores', storeData);
    return response.data.data;
  },
};
