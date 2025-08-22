// components/modals/AddStoreModal.tsx
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { adminService } from '../../services/adminService';

interface AddStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStoreAdded: () => void;
}

// Define the store creation data type based on your API
interface StoreCreateData {
  name: string;
  email: string;
  address: string;
  ownerId: string;
}

export const AddStoreModal: React.FC<AddStoreModalProps> = ({ isOpen, onClose, onStoreAdded }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<StoreCreateData>({
    name: '',
    email: '',
    address: '',
    ownerId: '',
  });
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (field: keyof StoreCreateData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      await adminService.createStore(formData);
      onStoreAdded();
      onClose();
      // Reset form
      setFormData({
        name: '',
        email: '',
        address: '',
        ownerId: '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create store');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='sm:max-w-[500px]'>
        <DialogHeader>
          <DialogTitle>Add New Store</DialogTitle>
          <DialogDescription>Register a new store in the system. Click save when you're done.</DialogDescription>
        </DialogHeader>

        {error && <div className='bg-destructive/15 text-destructive px-4 py-3 rounded-md text-sm'>{error}</div>}

        <form onSubmit={handleSubmit} className='space-y-4 py-4'>
          <div className='space-y-2'>
            <Label htmlFor='name'>Store Name</Label>
            <Input
              id='name'
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              required
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='email'>Email</Label>
            <Input
              id='email'
              type='email'
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              required
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='address'>Address</Label>
            <Input
              id='address'
              value={formData.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              required
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='ownerId'>Owner ID</Label>
            <Input
              id='ownerId'
              value={formData.ownerId}
              onChange={(e) => handleInputChange('ownerId', e.target.value)}
              placeholder='User ID of the store owner'
              required
            />
          </div>

          <div className='flex justify-end space-x-3 pt-4'>
            <Button type='button' variant='outline' onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type='submit' disabled={isLoading}>
              {isLoading ? 'Creating...' : 'Create Store'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
