import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { StoreIcon, Star, BarChart3 } from 'lucide-react';
import { storeOwnerService, type StoreOwnerStats, type StoreRating } from '../../services/storeOwnerService';
import { AddStoreForm } from './AddStoreForm';

export const StoreOwnerDashboard: React.FC = () => {
  const [stats, setStats] = useState<StoreOwnerStats | null>(null);
  const [recentRatings, setRecentRatings] = useState<StoreRating[]>([]);
  const [myStores, setMyStores] = useState<unknown[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const [statsData, ratingsData, storesData] = await Promise.all([
        storeOwnerService.getDashboardStats(),
        storeOwnerService.getRecentRatings(),
        storeOwnerService.getMyStores(),
      ]);

      console.log('frontend stateData:', statsData);
      console.log('frontend ratingsData:', ratingsData);
      console.log('frontend storesData:', storesData); // 👈 Add this debug log

      setStats(statsData.data);

      console.log('frontend stats : ', stats);

      setRecentRatings(Array.isArray(ratingsData) ? ratingsData : []);
      setMyStores(Array.isArray(storesData) ? storesData : []);
    } catch (error) {
      console.error('Failed to load store owner data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className='min-h-screen bg-gray-100 flex items-center justify-center'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-100'>
      <header className='bg-white shadow-sm'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center'>
          <h1 className='text-2xl font-bold text-gray-900'>Store Owner Dashboard</h1>
          <div className='flex items-center space-x-4'>
            <span className='text-gray-700'>Welcome, {user?.name}</span>
            <span className='px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full'>{user?.role}</span>
          </div>
        </div>
      </header>

      <main className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <Tabs value={activeTab} onValueChange={setActiveTab} className='space-y-6'>
          <TabsList className='grid w-full grid-cols-3'>
            <TabsTrigger value='overview' className='flex items-center gap-2'>
              <BarChart3 className='h-4 w-4' />
              Overview
            </TabsTrigger>
            <TabsTrigger value='stores' className='flex items-center gap-2'>
              <StoreIcon className='h-4 w-4' />
              My Stores ({Array.isArray(myStores) ? myStores.length : 0})
            </TabsTrigger>
            <TabsTrigger value='ratings' className='flex items-center gap-2'>
              <Star className='h-4 w-4' />
              Recent Ratings
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value='overview'>
            <DashboardOverview stats={stats} recentRatings={recentRatings} />
          </TabsContent>

          {/* Stores Tab */}
          <TabsContent value='stores'>
            <StoresManagement
              stores={myStores}
              onStoreAdded={loadDashboardData} // Fixed: Pass the actual function
            />
          </TabsContent>

          {/* Ratings Tab */}
          <TabsContent value='ratings'>
            <RatingsManagement ratings={recentRatings} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

// Overview Component
const DashboardOverview: React.FC<{
  stats: StoreOwnerStats | null;
  recentRatings: StoreRating[];
}> = ({ stats, recentRatings }) => {
  return (
    <div className='space-y-6'>
      {/* Stats Grid */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total Stores</CardTitle>
            <StoreIcon className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{stats?.totalStores ?? 0}</div>
            <p className='text-xs text-muted-foreground'>Your stores</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total Ratings</CardTitle>
            <Star className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{stats?.totalRatings || 0}</div>
            <p className='text-xs text-muted-foreground'>Total ratings received</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Average Rating</CardTitle>
            <Star className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{stats?.averageRating || '0.0'}</div>
            <p className='text-xs text-muted-foreground'>Overall average</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Ratings */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Ratings</CardTitle>
          <CardDescription>Latest ratings received across your stores</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            {Array.isArray(recentRatings) &&
              recentRatings.slice(0, 5).map((rating) => (
                <div key={rating.id} className='flex items-center justify-between p-3 border rounded-lg'>
                  <div className='flex items-center space-x-3'>
                    <div className='flex items-center'>
                      <Star className='h-4 w-4 fill-yellow-400 text-yellow-400 mr-1' />
                      <span className='font-semibold'>{rating.rating}</span>
                    </div>
                    <div>
                      <p className='text-sm font-medium'>{rating.user.name}</p>
                      <p className='text-xs text-muted-foreground'>{rating.store.name}</p>
                    </div>
                  </div>
                  <span className='text-xs text-muted-foreground'>
                    {new Date(rating.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            {(!recentRatings || recentRatings.length === 0) && (
              <p className='text-sm text-muted-foreground'>No recent ratings</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Stores Management Component
const StoresManagement: React.FC<{
  stores: any[];
  onStoreAdded: () => void;
}> = ({ stores, onStoreAdded }) => {
  // Ensure stores is always an array
  const safeStores = Array.isArray(stores) ? stores : [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>My Stores</CardTitle>
        <CardDescription>Stores that you own and manage</CardDescription>
      </CardHeader>
      <CardContent>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          {safeStores.map((store) => (
            <Card key={store.id} className='bg-muted/50'>
              <CardHeader className='pb-3'>
                <CardTitle className='text-lg'>{store.name}</CardTitle>
                <CardDescription>{store.address}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className='flex items-center justify-between text-sm'>
                  <div className='flex items-center'>
                    <Star className='h-4 w-4 fill-yellow-400 text-yellow-400 mr-1' />
                    {/* <span>{store.averageRating?.toFixed(1) || "0.0"}</span> */}
                    <span>{store.averageRating || '0.0'}</span>
                  </div>
                  <span className='text-muted-foreground'>{store.totalRatings || 0} ratings</span>
                </div>
                <Button variant='outline' className='w-full mt-3'>
                  View Details
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
        {safeStores.length === 0 && (
          <div className='text-center py-8'>
            <StoreIcon className='h-12 w-12 text-muted-foreground mx-auto mb-4' />
            <p className='text-muted-foreground'>No stores found</p>
            <AddStoreForm onStoreAdded={onStoreAdded} />
          </div>
        )}

        {safeStores.length > 0 && (
          <div className='mt-6'>
            <AddStoreForm onStoreAdded={onStoreAdded} />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Ratings Management Component
const RatingsManagement: React.FC<{ ratings: StoreRating[] }> = ({ ratings }) => {
  // Ensure ratings is always an array
  const safeRatings = Array.isArray(ratings) ? ratings : [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Ratings</CardTitle>
        <CardDescription>All recent ratings across your stores</CardDescription>
      </CardHeader>
      <CardContent>
        <div className='rounded-md border'>
          <table className='w-full'>
            <thead>
              <tr className='border-b bg-muted/50'>
                <th className='p-4 text-left font-medium'>User</th>
                <th className='p-4 text-left font-medium'>Store</th>
                <th className='p-4 text-left font-medium'>Rating</th>
                <th className='p-4 text-left font-medium'>Date</th>
                <th className='p-4 text-left font-medium'>Actions</th>
              </tr>
            </thead>
            <tbody>
              {safeRatings.map((rating) => (
                <tr key={rating.id} className='border-b'>
                  <td className='p-4'>
                    <div>
                      <p className='font-medium'>{rating.user.name}</p>
                      <p className='text-sm text-muted-foreground'>{rating.user.email}</p>
                    </div>
                  </td>
                  <td className='p-4'>{rating.store.name}</td>
                  <td className='p-4'>
                    <div className='flex items-center'>
                      <Star className='h-4 w-4 fill-yellow-400 text-yellow-400 mr-1' />
                      <span className='font-semibold'>{rating.rating}</span>
                    </div>
                  </td>
                  <td className='p-4 text-sm text-muted-foreground'>
                    {new Date(rating.createdAt).toLocaleDateString()}
                  </td>
                  <td className='p-4'>
                    <Button variant='outline' size='sm'>
                      View Details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {safeRatings.length === 0 && (
            <div className='text-center py-8'>
              <Star className='h-12 w-12 text-muted-foreground mx-auto mb-4' />
              <p className='text-muted-foreground'>No ratings yet</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
