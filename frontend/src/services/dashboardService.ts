import { ApiResponse } from '../lib/apiResponse';
import { api } from '../lib/axios';

export interface DashboardStats {
  totalStores: number;
  userRatingsCount: number;
  averageUserRating: number;
  recentActivity?: unknown[];
}

export const dashboardService = {
  // Get dashboard stats for the current user
  async getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },

  // Get user-specific stats
  async getUserStats(): Promise<
    ApiResponse<{
      ratingsCount: number;
      averageRating: number;
      recentRatings: unknown[];
    }>
  > {
    const response = await api.get('/user/stats');
    return response.data;
  },
};
