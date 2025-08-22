import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Link } from 'react-router-dom';
// import { dashboardService, DashboardStats } from "../../services/dashboardService";
import { Skeleton } from '../../components/ui/skeleton';
import { ApiResponse } from '../../lib/apiResponse';
// import { ApiResponse } from "../../utils/apiResponse";
import { dashboardService, type DashboardStats } from '../../services/dashboardService';

export const DashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response: ApiResponse<DashboardStats> = await dashboardService.getDashboardStats();

      if (response.success && response.data) {
        console.log('RESPONSE DATA - -- - : ', response.data);
        setStats(response.data);
      } else {
        setError(response.message || 'Failed to load dashboard data');
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
  };

  if (loading) {
    return (
      <div className='min-h-screen bg-gray-100'>
        <header className='bg-white shadow-sm'>
          <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center'>
            <Skeleton className='h-8 w-48' />
            <div className='flex items-center space-x-4'>
              <Skeleton className='h-6 w-32' />
              <Skeleton className='h-6 w-20 rounded-full' />
              <Skeleton className='h-9 w-20' />
            </div>
          </div>
        </header>

        <main className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {[...Array(3)].map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className='h-6 w-32' />
                  <Skeleton className='h-4 w-48' />
                </CardHeader>
                <CardContent>
                  <Skeleton className='h-8 w-16' />
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className='min-h-screen bg-gray-100 flex items-center justify-center'>
        <div className='text-center'>
          <div className='text-red-500 mb-4'>{error}</div>
          <Button onClick={loadDashboardData}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-100'>
      <header className='bg-white shadow-sm'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center'>
          <h1 className='text-2xl font-bold text-gray-900'>Dashboard</h1>
          <div className='flex items-center space-x-4'>
            <span className='text-gray-700'>Welcome, {user?.name}</span>
            <span className='px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full'>{user?.role}</span>
            <Button onClick={handleLogout} variant='outline'>
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {/* Stats Cards */}
          <Card>
            <CardHeader>
              <CardTitle>Stores</CardTitle>
              <CardDescription>Total stores available</CardDescription>
            </CardHeader>
            <CardContent>
              <p className='text-3xl font-bold'>{stats?.totalStores || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Your Ratings</CardTitle>
              <CardDescription>Ratings you've submitted</CardDescription>
            </CardHeader>
            <CardContent>
              <p className='text-3xl font-bold'>{stats?.userRatingsCount || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Average Rating</CardTitle>
              <CardDescription>Your average rating score</CardDescription>
            </CardHeader>
            <CardContent>
              <p className='text-3xl font-bold'>
                {stats?.averageUserRating ? stats.averageUserRating.toFixed(1) : '0.0'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className='mt-8 space-y-4'>
          <h2 className='text-xl font-semibold'>Quick Actions</h2>
          <div className='flex flex-wrap gap-4'>
            <Link to='/stores'>
              <Button>Browse Stores</Button>
            </Link>
            <Link to='/profile'>
              <Button variant='outline'>Update Profile</Button>
            </Link>

            {user?.role === 'admin' && (
              <Link to='/admin'>
                <Button variant='outline'>Admin Dashboard</Button>
              </Link>
            )}

            {user?.role === 'store_owner' && (
              <Link to='/store-owner'>
                <Button variant='outline'>Store Owner Dashboard</Button>
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
