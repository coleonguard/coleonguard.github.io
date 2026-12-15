// Use the same warm particle tint for the moving parts of each study.
export const gold='227,202,156';
export function signal(amount){
  return [221+6*amount,234-32*amount,255-99*amount].map(Math.round).join(',');
}
