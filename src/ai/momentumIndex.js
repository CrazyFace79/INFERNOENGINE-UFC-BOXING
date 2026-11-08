export const calculateMomentumIndex = (recentResults) => {
  if (!recentResults || recentResults.length === 0) return 0.5;
  
  const weights = recentResults.map((_, index) => 
    Math.pow(1.5, recentResults.length - index - 1)
  );
  
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  
  const weightedScore = recentResults.reduce((sum, result, index) => {
    const score = result === 'win' ? 1 : result === 'draw' ? 0.5 : 0;
    return sum + (score * weights[index]);
  }, 0);
  
  return weightedScore / totalWeight;
};

export const adjustProbabilityForMomentum = (baseProbability, momentum1, momentum2) => {
  const momentumDiff = momentum1 - momentum2;
  const adjustment = momentumDiff * 0.1;
  
  const adjustedProb = baseProbability + adjustment;
  return Math.max(0.1, Math.min(0.9, adjustedProb));
};