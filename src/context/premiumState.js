import { createContext, useContext } from 'react';

export const PremiumContext = createContext(null);

export function usePremium() {
  return useContext(PremiumContext);
}
