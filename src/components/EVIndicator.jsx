import React from 'react';
import { Badge } from '@/components/ui/badge';

const EVIndicator = ({ ev }) => {
    let classification = 'NEGATIVE';
    let variant = 'destructive';

    if (ev > 0.12) {
        classification = 'PREMIUM';
        variant = 'premium'; // Custom variant
    } else if (ev > 0.05) {
        classification = 'GOOD';
        variant = 'success'; // Custom variant
    } else if (ev > 0) {
        classification = 'RISKY';
        variant = 'warning'; // Custom variant
    }

    const evPercent = (ev * 100).toFixed(1);

    return (
        <div className="flex items-center justify-center gap-2">
            <span className={`font-bold ${
                variant === 'destructive' ? 'text-red-400' : 
                variant === 'warning' ? 'text-yellow-400' : 
                variant === 'success' ? 'text-green-400' : 'text-purple-400'
            }`}>
                {evPercent}%
            </span>
            <Badge variant={variant}>{classification}</Badge>
        </div>
    );
};

export default EVIndicator;