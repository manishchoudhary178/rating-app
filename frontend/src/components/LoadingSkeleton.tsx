import React from 'react';

export const CardSkeleton: React.FC = () => {
  return (
    <div className='animate-pulse'>
      <div className='bg-gray-200 h-4 rounded w-3/4 mb-2'></div>
      <div className='bg-gray-200 h-3 rounded w-1/2'></div>
    </div>
  );
};

export const TableSkeleton: React.FC = () => {
  return (
    <div className='animate-pulse space-y-2'>
      {[...Array(5)].map((_, i) => (
        <div key={i} className='bg-gray-200 h-10 rounded'></div>
      ))}
    </div>
  );
};
