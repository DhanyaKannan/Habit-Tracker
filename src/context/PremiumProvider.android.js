import React, { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { addNetworkStateListener, getNetworkStateAsync } from 'expo-network';
import { getSetting, setSetting } from '../database/db';
import { PremiumContext } from './premiumState';

const PLUS = 'plus_10';
const PRO = 'pro_50';
const PRO_UPGRADE = 'pro_upgrade_40';
const PRODUCTS = new Set([PLUS, PRO, PRO_UPGRADE]);
const PLAN_KEY = 'premium_plan';

function resolvePlan(purchases) {
  const owned = new Set(purchases.map(({ productId }) => productId));
  if (owned.has(PRO) || (owned.has(PLUS) && owned.has(PRO_UPGRADE))) return 'pro';
  return owned.has(PLUS) ? 'plus' : 'free';
}

async function isOnline() {
  const network = await getNetworkStateAsync();
  return network.isConnected === true && network.isInternetReachable === true;
}

export function PremiumProvider({ children }) {
  const [state, setState] = useState({
    supported: true,
    ready: false,
    plan: 'free',
    price: null,
    pending: false,
    busy: false,
    purchasing: false,
    message: null,
  });
  const commands = useRef({});

  useEffect(() => {
    let mounted = true;
    let connected = false;
    let activePurchase = false;
    let queue = Promise.resolve();
    let plan = 'free';
    let savedPlan;
    let network;
    let foreground;
    let updated;
    let failed;
    let billing;

    const update = (patch) => {
      if (mounted) setState((current) => ({ ...current, ...patch }));
    };

    const enqueue = (action) => {
      queue = queue.then(async () => {
        if (mounted) await action();
      }).catch(() => update({ message: 'unavailable' }));
      return queue;
    };

    async function connect() {
      if (!billing) return false;
      try {
        if (!(await isOnline())) return false;
        if (!connected) connected = await billing.initConnection();
        return connected;
      } catch {
        connected = false;
        return false;
      }
    }

    async function reconcile() {
      if (!(await connect())) return null;

      try {
        const purchases = await billing.getAvailablePurchases();
        if (!Array.isArray(purchases) || !(await isOnline()) || !mounted) return null;

        const relevant = purchases.filter((purchase) =>
          purchase.store === 'google' &&
          PRODUCTS.has(purchase.productId) &&
          (!purchase.packageNameAndroid || purchase.packageNameAndroid === 'com.dhanyakannan.habitflow')
        );
        const completed = relevant.filter((purchase) =>
          purchase.purchaseState === 'purchased' && purchase.purchaseToken
        );
        const pending = relevant.some((purchase) => purchase.productId === PLUS && purchase.purchaseState === 'pending');
        plan = resolvePlan(completed);

        update({ plan, pending, message: null, ...(plan !== 'free' && { price: null }) });
        let retry = false;

        if (plan !== savedPlan) {
          try {
            await setSetting(PLAN_KEY, plan);
            savedPlan = plan;
          } catch {
            retry = true;
          }
        }

        for (const purchase of completed) {
          if (purchase.isAcknowledgedAndroid) continue;
          try {
            await billing.finishTransaction({ purchase, isConsumable: false });
          } catch {
            retry = true;
          }
        }

        return { pending, retry };
      } catch {
        connected = false;
        return null;
      }
    }

    async function plusProduct() {
      const products = await billing.fetchProducts({ skus: [PLUS], type: 'in-app' });
      const product = products?.find(({ id }) => id === PLUS);
      if (!product?.displayPrice) return null;

      const offers = product.discountOffers ?? [];
      // A non-consumable is a buy option. Exclude rental purchase options.
      const offer = offers.find((item) => !item.rentalDetailsAndroid && !item.preorderDetailsAndroid);
      if (offers.length && !offer) return null;
      return { price: offer?.displayPrice ?? product.displayPrice, offerToken: offer?.offerTokenAndroid };
    }

    async function refresh(restoring = false) {
      update({ busy: true, price: null, message: null });
      try {
        const result = await reconcile();
        if (!result) {
          update({ message: 'unavailable' });
          return;
        }
        if (result.retry) update({ message: 'needsRetry' });
        else if (restoring) update({ message: plan === 'free' ? (result.pending ? 'pending' : 'noneFound') : 'restored' });

        if (plan === 'free' && !result.pending) {
          try {
            const product = await plusProduct();
            update({ price: product?.price ?? null });
          } catch {
            // Purchase availability does not change confirmed ownership.
          }
        }
      } finally {
        update({ busy: false });
      }
    }

    async function buy() {
      if (!billing || activePurchase) return;
      activePurchase = true;
      update({ purchasing: true, message: null });
      let awaitingResult = false;
      try {
        const result = await reconcile();
        if (!result) {
          update({ price: null, message: 'unavailable' });
          return;
        }
        if (plan !== 'free' || result.pending) return;
        const product = await plusProduct();
        update({ price: product?.price ?? null });
        if (!product) {
          update({ message: 'unavailable' });
          return;
        }
        await billing.requestPurchase({
          type: 'in-app',
          request: {
            google: {
              skus: [PLUS],
              ...(product.offerToken && { offerToken: product.offerToken }),
            },
          },
        });
        awaitingResult = true;
      } catch (error) {
        if (error.code !== billing.ErrorCode.UserCancelled) {
          update({ message: 'purchaseFailed' });
        }
      } finally {
        if (!awaitingResult) {
          activePurchase = false;
          update({ purchasing: false });
        }
      }
    }

    enqueue(async () => {
      try {
        const cached = await getSetting(PLAN_KEY, 'free');
        if (cached === 'plus' || cached === 'pro' || cached === 'free') {
          plan = cached;
          savedPlan = cached;
        }
      } catch {
        // The app can still start and reconcile with Google Play.
      }
      update({ plan, ready: true });
      if (!mounted) return;

      try {
        billing = require('expo-iap');
        updated = billing.purchaseUpdatedListener((purchase) => {
          if (!PRODUCTS.has(purchase.productId)) return;
          activePurchase = false;
          update({ purchasing: false });
          enqueue(() => refresh());
        });
        failed = billing.purchaseErrorListener((error) => {
          activePurchase = false;
          update({ purchasing: false });
          if (error.code === billing.ErrorCode.AlreadyOwned) {
            enqueue(() => refresh(true));
          } else if (error.code !== billing.ErrorCode.UserCancelled) {
            update({ message: 'purchaseFailed' });
          }
        });

        foreground = AppState.addEventListener('change', (next) => {
          if (next === 'active' && !activePurchase) enqueue(() => refresh());
        });
        network = addNetworkStateListener((status) => {
          if (status.isConnected && status.isInternetReachable === true && !activePurchase) {
            enqueue(() => refresh());
          } else if (!status.isConnected || status.isInternetReachable === false) {
            update({ price: null, message: 'unavailable' });
          }
        });
        await refresh();
      } catch {
        update({ message: 'unavailable' });
      }
    });

    commands.current = {
      buy: () => enqueue(buy),
      restore: () => enqueue(() => refresh(true)),
    };

    return () => {
      mounted = false;
      commands.current = {};
      network?.remove();
      foreground?.remove();
      updated?.remove();
      failed?.remove();
      queue.finally(() => billing?.endConnection().catch(() => {}));
    };
  }, []);

  const value = {
    ...state,
    hasPlus: state.plan === 'plus' || state.plan === 'pro',
    buy: () => commands.current.buy?.(),
    restore: () => commands.current.restore?.(),
  };

  return <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>;
}
