import { api } from '../lib/axios';

export interface Store {
  id: string;
  name: string;
  email: string;
  address: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  averageRating?: number;
  totalRatings?: number;
}

export interface Rating {
  userId: string;
  storeId: string;
  rating: number;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

export const storeService = {
  // Get all stores with optional filters
  async getStores(filters?: { name?: string; address?: string }): Promise<Store[]> {
    const params = new URLSearchParams();
    if (filters?.name) params.append('name', filters.name);
    if (filters?.address) params.append('address', filters.address);

    const response = await api.get(`/stores?${params}`);
    return response.data.data;
  },

  // Get single store by ID
  async getStoreById(storeId: string): Promise<Store> {
    const response = await api.get(`/stores/${storeId}`);
    return response.data.data;
  },

  // Submit or update rating
  async submitRating(storeId: string, rating: number): Promise<Rating> {
    const response = await api.post(`/stores/${storeId}/rate`, { rating });
    return response.data.data;
  },

  // Get user's rating for a store
  async getUserRating(storeId: string): Promise<Rating | null> {
    const response = await api.get(`/stores/${storeId}/my-rating`);
    return response.data.data;
  },

  // Search stores
  async searchStores(query: string): Promise<Store[]> {
    const response = await api.get(`/stores?name=${query}&address=${query}`);
    return response.data.data;
  },
};
