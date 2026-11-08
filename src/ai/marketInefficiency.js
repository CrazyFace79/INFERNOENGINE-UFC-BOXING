export const detectMarketInefficiency = (modelProbability, marketOdds) => {
  const marketProbability = 1 / marketOdds;
  const edge = modelProbability - marketProbability;
  const inefficiency = Math.abs(edge);
  
  return {
    edge,
    inefficiency,
    isInefficient: inefficiency > 0.05,
    direction: edge > 0 ? 'overpriced' : 'underpriced'
  };
};

export const calculateMarketSharpness = (odds) => {
  const margin = (1 / odds[0] + 1 / odds[1]) - 1;
  
  return {
    margin,
    sharpness: 1 - margin,
    isSharp: margin < 0.05
  };
};