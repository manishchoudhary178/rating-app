export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'store_owner' | 'admin';
  isActive: boolean;
  createdAt: string;
}

export interface Store {
  id: string;
  name: string;
  email: string;
  address: string;
  phone?: string;
  averageRating?: number;
  totalRatings?: number;
  owner?: {
    id: string;
    name: string;
  };
}

export interface AdminStats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
  recentActivity?: {
    action: string;
    time: string;
  }[];
}

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  role: 'user' | 'store_owner' | 'admin';
  isActive: boolean;
}

export interface CreateStoreData {
  name: string;
  email: string;
  address: string;
  phone?: string;
  ownerId: string;
  description?: string;
}
