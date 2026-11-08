import React from 'react';
import { Badge } from '@/components/ui/badge';

const RiskMeter = ({ risk }) => {
    let variant = 'default';
    if (risk === 'LOW') variant = 'success';
    if (risk === 'MEDIUM') variant = 'warning';
    if (risk === 'HIGH') variant = 'destructive';

    return <Badge variant={variant}>{risk}</Badge>;
};

export default RiskMeter;