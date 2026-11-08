export const assessInjuryImpact = (player, injuryStatus) => {
  console.log('Injury impact model - stub implementation');
  
  if (!injuryStatus || injuryStatus === 'healthy') {
    return { impactScore: 0, adjustedProbability: 1.0 };
  }
  
  const severityMap = {
    'minor': 0.05,
    'moderate': 0.15,
    'major': 0.30,
    'out': 1.0
  };
  
  const impact = severityMap[injuryStatus] || 0;
  
  return {
    impactScore: impact,
    adjustedProbability: 1 - impact
  };
};