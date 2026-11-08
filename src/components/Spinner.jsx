import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const sizeClasses = {
  sm: 'h-4 w-4',
  md: 'h-8 w-8',
  lg: 'h-16 w-16',
};

const Spinner = ({ size = 'md', className }) => {
  return (
    <Loader2 className={cn('animate-spin text-purple-400', sizeClasses[size], className)} />
  );
};

export default Spinner;