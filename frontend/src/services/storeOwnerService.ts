// import { api } from '../lib/axios';

// export interface StoreOwnerStats {
//   totalStores: number;
//   totalRatings: number;
//   averageRating: number;
//   recentRatings: Array<{
//     userName: string;
//     rating: number;
//     storeName: string;
//     time: string;
//   }>;
// }

// export interface StoreRating {
//   id: string;
//   rating: number;
//   createdAt: string;
//   user: {
//     id: string;
//     name: string;
//     email: string;
//   };
//   store: {
//     id: string;
//     name: string;
//   };
// }

// export interface Store {
//   id: string;
//   name: string;
//   address: string;
//   description?: string;
//   averageRating?: number;
//   totalRatings?: number;
//   createdAt: string;
//   updatedAt: string;
// }

// export const storeOwnerService = {
//   // Get store owner dashboard statistics
//   async getDashboardStats(): Promise<StoreOwnerStats> {
//     const response = await api.get('/store-owner/dashboard/stats');
//     return response.data.data;
//   },

//   // Get stores owned by the current user
//   async getMyStores(): Promise<Store[]> {
//     const response = await api.get('/store-owner/stores');
//     return response.data.data;
//   },

//   // Get ratings for a specific store
//   async getStoreRatings(storeId: string): Promise<StoreRating[]> {
//     const response = await api.get(`/store-owner/stores/${storeId}/ratings`);
//     return response.data.data;
//   },

//   // Get recent ratings across all owned stores
//   async getRecentRatings(): Promise<StoreRating[]> {
//     const response = await api.get('/store-owner/ratings/recent');
//     return response.data.data;
//   },

//   // Create a new store
//   async createStore(storeData: {
//     name: string;
//     address: string;
//     description?: string;
//   }): Promise<Store> {
//     const response = await api.post('/store-owner/stores', storeData);
//     return response.data.data;
//   }
// };

// services/storeOwnerService.ts
import { api } from '../lib/axios';

export interface StoreOwnerStats {
  data(data: unknown): unknown;
  totalStores: number;
  totalRatings: number;
  averageRating: number;
}

export interface StoreRating {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  store: {
    id: string;
    name: string;
    address: string;
  };
}

export interface Store {
  id: string;
  name: string;
  address: string;
  description?: string;
  averageRating?: number;
  totalRatings?: number;
}

export const storeOwnerService = {
  // FIXED: Updated endpoint to match your backend
  getDashboardStats: async (): Promise<StoreOwnerStats> => {
    const response = await api.get('/store-owner/dashboard/stats');
    return response.data;
  },

  // FIXED: Updated endpoint to match your backend
  getRecentRatings: async (): Promise<StoreRating[]> => {
    try {
      const res = await api.get('/store-owner/ratings/recent');
      return res.data?.ratings ?? [];
    } catch (err) {
      console.error('Error fetching recent ratings:', err);
      return [];
    }
  },

  // FIXED: Updated endpoint to match your backend
  getMyStores: async (): Promise<Store[]> => {
    const response = await api.get('/store-owner/stores');
    return response.data;
  },

  // FIXED: Updated endpoint to match your backend
  createStore: async (storeData: { name: string; address: string; description?: string }): Promise<Store> => {
    const response = await api.post('/store-owner/stores', storeData);
    return response.data;
  },
};
