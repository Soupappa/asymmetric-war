export function calculateStrikeTargetAttempts(
  arrivingStrikes: number,
  targetCoverage: number,
  strikePower: number,
  random: () => number,
): number {
  const expectedAttempts = Math.max(0, arrivingStrikes)
    * Math.max(0, targetCoverage)
    * Math.max(0, strikePower);
  const guaranteedAttempts = Math.floor(expectedAttempts);
  const fractionalAttempt = expectedAttempts - guaranteedAttempts;

  return guaranteedAttempts + (fractionalAttempt > 0 && random() < fractionalAttempt ? 1 : 0);
}
