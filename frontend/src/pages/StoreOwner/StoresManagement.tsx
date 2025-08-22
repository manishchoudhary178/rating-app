import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Star, StoreIcon, Plus, X } from 'lucide-react';

interface Store {
  id: string;
  name: string;
  address: string;
  averageRating?: number;
  totalRatings?: number;
}

interface AddStoreFormProps {
  isOpen: boolean;
  onClose: () => void;
  onAddStore: (store: Omit<Store, 'id' | 'averageRating' | 'totalRatings'>) => void;
}

const AddStoreForm: React.FC<AddStoreFormProps> = ({ isOpen, onClose, onAddStore }) => {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && address.trim()) {
      onAddStore({ name: name.trim(), address: address.trim() });
      setName('');
      setAddress('');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
      <div className='bg-white rounded-lg p-6 w-full max-w-md'>
        <div className='flex justify-between items-center mb-4'>
          <h2 className='text-xl font-semibold'>Add New Store</h2>
          <Button variant='ghost' size='icon' onClick={onClose}>
            <X className='h-4 w-4' />
          </Button>
        </div>
        <form onSubmit={handleSubmit} className='space-y-4'>
          <div>
            <label htmlFor='name' className='block text-sm font-medium mb-1'>
              Store Name
            </label>
            <input
              id='name'
              type='text'
              value={name}
              onChange={(e) => setName(e.target.value)}
              className='w-full p-2 border rounded-md'
              placeholder='Enter store name'
              required
            />
          </div>
          <div>
            <label htmlFor='address' className='block text-sm font-medium mb-1'>
              Address
            </label>
            <textarea
              id='address'
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className='w-full p-2 border rounded-md'
              placeholder='Enter store address'
              rows={3}
              required
            />
          </div>
          <div className='flex justify-end space-x-2 pt-2'>
            <Button type='button' variant='outline' onClick={onClose}>
              Cancel
            </Button>
            <Button type='submit'>Add Store</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface StoresManagementSectionProps {
  stores: Store[];
  onAddStoreClick: () => void;
}

const StoresManagementSection: React.FC<StoresManagementSectionProps> = ({ stores, onAddStoreClick }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>My Stores</CardTitle>
        <CardDescription>Stores that you own and manage</CardDescription>
      </CardHeader>
      <CardContent>
        {stores.length > 0 ? (
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            {stores.map((store) => (
              <Card key={store.id} className='bg-muted/50'>
                <CardHeader className='pb-3'>
                  <CardTitle className='text-lg'>{store.name}</CardTitle>
                  <CardDescription>{store.address}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='flex items-center justify-between text-sm'>
                    <div className='flex items-center'>
                      <Star className='h-4 w-4 fill-yellow-400 text-yellow-400 mr-1' />
                      <span>{store.averageRating?.toFixed(1) || '0.0'}</span>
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
        ) : (
          <div className='text-center py-8'>
            <StoreIcon className='h-12 w-12 text-muted-foreground mx-auto mb-4' />
            <p className='text-muted-foreground'>No stores found</p>
            <Button className='mt-4' onClick={onAddStoreClick}>
              <Plus className='h-4 w-4 mr-2' />
              Add Your First Store
            </Button>
          </div>
        )}

        {stores.length > 0 && (
          <div className='mt-6'>
            <Button onClick={onAddStoreClick}>
              <Plus className='h-4 w-4 mr-2' />
              Add Another Store
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

interface StoresManagementProps {
  initialStores?: Store[];
}

const StoresManagement: React.FC<StoresManagementProps> = ({ initialStores = [] }) => {
  const [stores, setStores] = useState<Store[]>(initialStores);
  const [isAddStoreModalOpen, setIsAddStoreModalOpen] = useState(false);

  const handleAddStore = (storeData: Omit<Store, 'id' | 'averageRating' | 'totalRatings'>) => {
    const newStore: Store = {
      id: Date.now().toString(),
      name: storeData.name,
      address: storeData.address,
      averageRating: 0,
      totalRatings: 0,
    };
    setStores([...stores, newStore]);
  };

  return (
    <>
      <StoresManagementSection stores={stores} onAddStoreClick={() => setIsAddStoreModalOpen(true)} />

      <AddStoreForm
        isOpen={isAddStoreModalOpen}
        onClose={() => setIsAddStoreModalOpen(false)}
        onAddStore={handleAddStore}
      />
    </>
  );
};

export default StoresManagement;
