import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Star } from 'lucide-react';
import { Button } from './ui/button';

interface RatingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  storeName: string;
  currentRating?: number;
  onRate: (rating: number) => Promise<void>;
}

export const RatingDialog: React.FC<RatingDialogProps> = ({ open, onOpenChange, storeName, currentRating, onRate }) => {
  const [selectedRating, setSelectedRating] = useState(currentRating || 0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRate = async () => {
    if (selectedRating === 0) return;

    setIsSubmitting(true);
    try {
      await onRate(selectedRating);
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to submit rating:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = () => {
    return [1, 2, 3, 4, 5].map((star) => (
      <Button key={star} variant='ghost' className='p-2 h-12 w-12' onClick={() => setSelectedRating(star)}>
        <Star className={`h-8 w-8 ${star <= selectedRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
      </Button>
    ));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rate {storeName}</DialogTitle>
        </DialogHeader>

        <div className='text-center space-y-6'>
          <div className='flex justify-center space-x-2'>{renderStars()}</div>

          <p className='text-lg font-semibold'>
            {selectedRating === 0 ? 'Select your rating' : `${selectedRating} stars`}
          </p>

          <div className='flex space-x-4 justify-center'>
            <Button variant='outline' onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleRate} disabled={selectedRating === 0 || isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Rating'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
