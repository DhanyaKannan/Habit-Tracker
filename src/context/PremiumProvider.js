import React from 'react';
import { PremiumContext } from './premiumState';

const unavailable = {
  supported: false,
  ready: true,
  plan: 'free',
  hasPlus: false,
};

export function PremiumProvider({ children }) {
  return <PremiumContext.Provider value={unavailable}>{children}</PremiumContext.Provider>;
}
