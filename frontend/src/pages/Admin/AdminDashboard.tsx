// Update your AdminDashboard component to handle real data
import React, { useState, useEffect } from 'react';
import { adminService, type AdminStats, type User, type Store } from '../../services/adminService';
import { Users, StoreIcon, Star, BarChart3, Plus, Activity } from 'lucide-react';
import { useAuth } from '../../contexts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { AddUserModal } from './AddUserModal';
import { AddStoreModal } from './AddStoreModal';
import { Skeleton } from '../../components/ui/skeleton';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isStoreModalOpen, setIsStoreModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [statsData, usersData, storesData] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getUsers(),
        adminService.getStores(),
      ]);

      setStats(statsData);
      setUsers(usersData);
      setStores(storesData);
    } catch (error) {
      console.error('Failed to load admin data:', error);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className='min-h-screen bg-gray-100 p-8'>
        <div className='max-w-7xl mx-auto space-y-6'>
          <Skeleton className='h-12 w-64' />
          <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className='h-32 rounded-lg' />
            ))}
          </div>
          <Skeleton className='h-64 rounded-lg' />
        </div>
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
          <h1 className='text-2xl font-bold text-gray-900'>Admin Dashboard</h1>
          <div className='flex items-center space-x-4'>
            <span className='text-gray-700'>Welcome, {user?.name}</span>
            <span className='px-2 py-1 bg-purple-100 text-purple-800 text-sm rounded-full'>{user?.role}</span>
          </div>
        </div>
      </header>

      <main className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <Tabs value={activeTab} onValueChange={setActiveTab} className='space-y-6'>
          <TabsList className='grid w-full grid-cols-4'>
            <TabsTrigger value='overview' className='flex items-center gap-2'>
              <BarChart3 className='h-4 w-4' />
              Overview
            </TabsTrigger>
            <TabsTrigger value='users' className='flex items-center gap-2'>
              <Users className='h-4 w-4' />
              Users ({users.length})
            </TabsTrigger>
            <TabsTrigger value='stores' className='flex items-center gap-2'>
              <StoreIcon className='h-4 w-4' />
              Stores ({stores.length})
            </TabsTrigger>
            <TabsTrigger value='actions' className='flex items-center gap-2'>
              <Plus className='h-4 w-4' />
              Quick Actions
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value='overview'>
            <DashboardOverview stats={stats} />
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value='users'>
            <UsersManagement users={users} onRefresh={loadDashboardData} onAddUser={() => setIsUserModalOpen(true)} />
          </TabsContent>

          {/* Stores Tab */}
          <TabsContent value='stores'>
            <StoresManagement
              stores={stores}
              onRefresh={loadDashboardData}
              onAddStore={() => setIsStoreModalOpen(true)}
            />
          </TabsContent>

          {/* Actions Tab */}
          <TabsContent value='actions'>
            <QuickActions
              onRefresh={loadDashboardData}
              onAddUser={() => setIsUserModalOpen(true)}
              onAddStore={() => setIsStoreModalOpen(true)}
            />
          </TabsContent>
        </Tabs>
      </main>

      {/* Modals */}
      <AddUserModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        onUserAdded={loadDashboardData}
      />

      <AddStoreModal
        isOpen={isStoreModalOpen}
        onClose={() => setIsStoreModalOpen(false)}
        onStoreAdded={loadDashboardData}
      />
    </div>
  );
};

// Update DashboardOverview to handle the new stats format
const DashboardOverview: React.FC<{ stats: AdminStats | null }> = ({ stats }) => {
  return (
    <div className='space-y-6'>
      {/* Stats Grid */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total Users</CardTitle>
            <Users className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{stats?.totalUsers || 0}</div>
            <p className='text-xs text-muted-foreground'>Registered users</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total Stores</CardTitle>
            <StoreIcon className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{stats?.totalStores || 0}</div>
            <p className='text-xs text-muted-foreground'>Registered stores</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total Ratings</CardTitle>
            <Star className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{stats?.totalRatings || 0}</div>
            <p className='text-xs text-muted-foreground'>Submitted ratings</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Activity className='h-5 w-5' />
            Recent Activity
          </CardTitle>
          <CardDescription>Latest actions in the system</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            {stats?.recentActivity && stats.recentActivity.length > 0 ? (
              stats.recentActivity.map((activity, index) => (
                <div key={index} className='flex items-center justify-between p-3 rounded-lg bg-muted/50'>
                  <span className='text-sm font-medium'>{activity.action}</span>
                  <span className='text-xs text-muted-foreground'>{activity.time}</span>
                </div>
              ))
            ) : (
              <p className='text-sm text-muted-foreground text-center py-8'>No recent activity</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Update UsersManagement component to include an add button
const UsersManagement: React.FC<{
  users: User[];
  onRefresh: () => void;
  onAddUser: () => void;
}> = ({ users, onAddUser }) => {
  return (
    <div className='space-y-4'>
      <div className='flex justify-between items-center'>
        <h2 className='text-2xl font-bold'>User Management</h2>
        <Button onClick={onAddUser}>
          <Plus className='h-4 w-4 mr-2' />
          Add User
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>Manage all system users</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='rounded-md border'>
            <table className='w-full'>
              <thead>
                <tr className='border-b bg-muted/50'>
                  <th className='p-4 text-left font-medium'>Name</th>
                  <th className='p-4 text-left font-medium'>Email</th>
                  <th className='p-4 text-left font-medium'>Role</th>
                  <th className='p-4 text-left font-medium'>Status</th>
                  <th className='p-4 text-left font-medium'>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className='border-b'>
                    <td className='p-4'>{user.name}</td>
                    <td className='p-4'>{user.email}</td>
                    <td className='p-4'>
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          user.role === 'admin'
                            ? 'bg-purple-100 text-purple-800'
                            : user.role === 'store_owner'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className='p-4'>
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className='p-4 text-sm text-muted-foreground'>
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Update StoresManagement component to include an add button
const StoresManagement: React.FC<{
  stores: Store[];
  onRefresh: () => void;
  onAddStore: () => void;
}> = ({ stores, onAddStore }) => {
  // Ensure stores is always an array
  const safeStores = Array.isArray(stores) ? stores : [];

  return (
    <div className='space-y-4'>
      <div className='flex justify-between items-center'>
        <h2 className='text-2xl font-bold'>Store Management</h2>
        <Button onClick={onAddStore}>
          <Plus className='h-4 w-4 mr-2' />
          Add Store
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Stores</CardTitle>
          <CardDescription>Manage all registered stores</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='rounded-md border'>
            <table className='w-full'>
              <thead>
                <tr className='border-b bg-muted/50'>
                  <th className='p-4 text-left font-medium'>Store Name</th>
                  <th className='p-4 text-left font-medium'>Email</th>
                  <th className='p-4 text-left font-medium'>Address</th>
                  <th className='p-4 text-left font-medium'>Rating</th>
                  <th className='p-4 text-left font-medium'>Ratings Count</th>
                  <th className='p-4 text-left font-medium'>Owner</th>
                </tr>
              </thead>
              <tbody>
                {safeStores.map((store) => (
                  <tr key={store.id} className='border-b'>
                    <td className='p-4 font-medium'>{store.name}</td>
                    <td className='p-4'>{store.email}</td>
                    <td className='p-4'>{store.address}</td>
                    <td className='p-4'>
                      <div className='flex items-center'>
                        <Star className='h-4 w-4 fill-yellow-400 text-yellow-400 mr-1' />
                        <span>
                          {(() => {
                            const rating = Number(store.averageRating);
                            return isNaN(rating) ? '0.0' : Math.max(0, Math.min(5, rating)).toFixed(1);
                          })()}
                        </span>
                      </div>
                    </td>
                    <td className='p-4'>{store.totalRatings || 0}</td>
                    <td className='p-4 text-sm text-muted-foreground'>{store.owner?.name || 'Unknown'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {safeStores.length === 0 && (
              <div className='text-center py-8'>
                <p className='text-muted-foreground'>No stores found</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Update the QuickActions component to use the new props
const QuickActions: React.FC<{
  onRefresh: () => void;
  onAddUser: () => void;
  onAddStore: () => void;
}> = ({ onAddUser, onAddStore }) => {
  return (
    <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
      <Card>
        <CardHeader>
          <CardTitle>Create New User</CardTitle>
          <CardDescription>Add a new user to the system</CardDescription>
        </CardHeader>
        <CardContent>
          <Button className='w-full' onClick={onAddUser}>
            <Plus className='h-4 w-4 mr-2' />
            Add User
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Create New Store</CardTitle>
          <CardDescription>Register a new store</CardDescription>
        </CardHeader>
        <CardContent>
          <Button className='w-full' onClick={onAddStore}>
            <Plus className='h-4 w-4 mr-2' />
            Add Store
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Generate Reports</CardTitle>
          <CardDescription>Download system reports</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant='outline' className='w-full'>
            Download CSV Report
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>System Health</CardTitle>
          <CardDescription>Check system status</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant='outline' className='w-full'>
            Run Health Check
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

// Keep the DashboardOverview component the same as in your original code
// const DashboardOverview: React.FC<{ stats: AdminStats | null; users: User[]; stores: Store[] }> = ({
//   stats,
//   users,
//   stores
// }) => {
//   return (
//     <div className="space-y-6">
//       {/* Stats Grid */}
//       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Total Users</CardTitle>
//             <Users className="h-4 w-4 text-muted-foreground" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-2xl font-bold">{stats?.totalUsers || users.length}</div>
//             <p className="text-xs text-muted-foreground">Registered users</p>
//           </CardContent>
//         </Card>

//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Total Stores</CardTitle>
//             <StoreIcon className="h-4 w-4 text-muted-foreground" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-2xl font-bold">{stats?.totalStores || stores.length}</div>
//             <p className="text-xs text-muted-foreground">Registered stores</p>
//           </CardContent>
//         </Card>

//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Total Ratings</CardTitle>
//             <Star className="h-4 w-4 text-muted-foreground" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-2xl font-bold">{stats?.totalRatings || 0}</div>
//             <p className="text-xs text-muted-foreground">Submitted ratings</p>
//           </CardContent>
//         </Card>
//       </div>

//       {/* Recent Activity */}
//       <Card>
//         <CardHeader>
//           <CardTitle>Recent Activity</CardTitle>
//           <CardDescription>Latest actions in the system</CardDescription>
//         </CardHeader>
//         <CardContent>
//           <div className="space-y-4">
//             {stats?.recentActivity?.map((activity, index) => (
//               <div key={index} className="flex items-center justify-between">
//                 <span className="text-sm">{activity.action}</span>
//                 <span className="text-xs text-muted-foreground">{activity.time}</span>
//               </div>
//             )) || (
//               <p className="text-sm text-muted-foreground">No recent activity</p>
//             )}
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   );
// };
