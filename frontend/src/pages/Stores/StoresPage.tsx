import React, { useState, useEffect } from 'react';
import { Search, Star, MapPin } from 'lucide-react';
import { storeService, type Store } from '../../services/storeService';
import { useAuth } from '../../contexts';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';

export const StoresPage: React.FC = () => {
  const [stores, setStores] = useState<Store[]>([]);
  const [filteredStores, setFilteredStores] = useState<Store[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadStores();
  }, []);

  useEffect(() => {
    filterStores();
  }, [searchTerm, stores]);

  const loadStores = async () => {
    try {
      setIsLoading(true);
      const storesData = await storeService.getStores();
      setStores(storesData);
    } catch (error) {
      console.error('Failed to load stores:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterStores = () => {
    if (!searchTerm.trim()) {
      setFilteredStores(stores);
      return;
    }

    const filtered = stores.filter(
      (store) =>
        store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        store.address.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredStores(filtered);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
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
          <h1 className='text-2xl font-bold text-gray-900'>Browse Stores</h1>
          <div className='flex items-center space-x-4'>
            <span className='text-gray-700'>Welcome, {user?.name}</span>
            <span className='px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full'>{user?.role}</span>
          </div>
        </div>
      </header>

      <main className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        {/* Search Bar */}
        <div className='mb-8'>
          <div className='relative'>
            <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5' />
            <Input
              type='text'
              placeholder='Search stores by name or address...'
              value={searchTerm}
              onChange={handleSearch}
              className='pl-10 pr-4 py-6 text-lg'
            />
          </div>
        </div>

        {/* Stores Grid */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {filteredStores.map((store) => (
            <StoreCard key={store.id} store={store} />
          ))}
        </div>

        {filteredStores.length === 0 && !isLoading && (
          <div className='text-center py-12'>
            <p className='text-gray-500 text-lg'>No stores found matching your search.</p>
          </div>
        )}
      </main>
    </div>
  );
};

// Store Card Component
const StoreCard: React.FC<{ store: Store }> = ({ store }) => {
  const [userRating, setUserRating] = useState<number | null>(null);
  const [isRating, setIsRating] = useState(false);

  useEffect(() => {
    loadUserRating();
  }, [store.id]);

  const loadUserRating = async () => {
    try {
      const rating = await storeService.getUserRating(store.id);
      setUserRating(rating?.rating || null);
    } catch (error) {
      console.error('Failed to load user rating:', error);
    }
  };

  const handleRate = async (rating: number) => {
    try {
      setIsRating(true);
      await storeService.submitRating(store.id, rating);
      setUserRating(rating);
      // You might want to refresh the store data to update average rating
    } catch (error) {
      console.error('Failed to submit rating:', error);
    } finally {
      setIsRating(false);
    }
  };

  const renderStars = () => {
    return [1, 2, 3, 4, 5].map((star) => (
      <Button
        key={star}
        variant='ghost'
        size='sm'
        className='p-1 h-6 w-6'
        onClick={() => handleRate(star)}
        disabled={isRating}
      >
        <Star
          className={`h-4 w-4 ${
            userRating && star <= userRating
              ? 'fill-yellow-400 text-yellow-400'
              : star <= (store.averageRating || 0)
                ? 'fill-gray-300 text-gray-300'
                : 'text-gray-300'
          }`}
        />
      </Button>
    ));
  };

  return (
    <Card className='hover:shadow-lg transition-shadow'>
      <CardHeader>
        <CardTitle className='text-xl'>{store.name}</CardTitle>
        <CardDescription className='flex items-center'>
          <MapPin className='h-4 w-4 mr-1' />
          {store.address}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className='space-y-4'>
          {/* Rating Display */}
          <div className='flex items-center justify-between'>
            <div className='flex items-center'>
              <div className='flex items-center mr-2'>
                <Star className='h-5 w-5 fill-yellow-400 text-yellow-400 mr-1' />
                <span className='font-semibold'>
                  {store.averageRating !== undefined && store.averageRating !== null
                    ? Number(store.averageRating).toFixed(1)
                    : '0.0'}
                </span>
              </div>
              <span className='text-sm text-gray-500'>({store.totalRatings || 0} ratings)</span>
            </div>
            <span className='text-sm text-gray-500'>{store.email}</span>
          </div>

          {/* Rate This Store */}
          <div>
            <p className='text-sm font-medium mb-2'>Your Rating:</p>
            <div className='flex items-center'>
              {renderStars()}
              {userRating && <span className='ml-2 text-sm text-gray-600'>({userRating} stars)</span>}
            </div>
          </div>

          {/* Action Buttons */}
          <div className='flex space-x-2'>
            <Button variant='default' className='flex-1'>
              View Details
            </Button>
            <Button variant='outline'>
              <MapPin className='h-4 w-4 mr-1' />
              Directions
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
