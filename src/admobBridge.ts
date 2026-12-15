import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  RewardAdPluginEvents,
  type RewardAdOptions,
} from '@capacitor-community/admob';

const TEST_REWARDED_AD_UNIT_ID = 'ca-app-pub-3940256099942544/5224354917';
export const LIVE_REWARDED_AD_UNIT_ID =
  'ca-app-pub-6479901620322601/9388519828';

let isAdMobInitialized = false;
let listenersAttached = false;
let activeRewardType: string | null = null;
let pendingRewardToGrant: string | null = null;

declare global {
  interface Window {
    onRewardedAdComplete?: (rewardType?: string | { type?: string }) => void;
    showRewardedAd?: (
      rewardType?: string,
      adUnitId?: string
    ) => Promise<void>;
    showMobileRewardedAd?: (
      rewardType?: string,
      adUnitId?: string
    ) => Promise<void>;
  }
}

function triggerRewardCallback(rewardType: string) {
  const run = () => {
    if (typeof window.onRewardedAdComplete === 'function') {
      window.onRewardedAdComplete(rewardType);
    }
  };
  setTimeout(run, 150);
}

export async function initAdMob(): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return;
  }

  if (!isAdMobInitialized) {
    await AdMob.initialize({
      initializeForTesting: true,
    });
    isAdMobInitialized = true;
  }

  if (!listenersAttached) {
    listenersAttached = true;

    AdMob.addListener(RewardAdPluginEvents.Rewarded, (reward) => {
      const rewardObjType =
        typeof reward === 'object' && reward !== null && 'type' in reward
          ? String((reward as { type?: unknown }).type || '')
          : '';
      const resolvedType =
        activeRewardType || rewardObjType || 'revive';
      pendingRewardToGrant = resolvedType;
    });

    AdMob.addListener(RewardAdPluginEvents.Dismissed, () => {
      const rewardToGive = pendingRewardToGrant;
      pendingRewardToGrant = null;
      activeRewardType = null;

      if (rewardToGive) {
        triggerRewardCallback(rewardToGive);
      }

      prepareRewardedAd().catch(() => {});
    });
  }
}

export async function prepareRewardedAd(
  adUnitId: string = TEST_REWARDED_AD_UNIT_ID
): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return;
  }

  await initAdMob();

  const options: RewardAdOptions = {
    adId: adUnitId,
    isTesting: true,
  };

  await AdMob.prepareRewardVideoAd(options);
}

export async function showRewardedAd(
  rewardType: string = 'revive',
  adUnitId: string = TEST_REWARDED_AD_UNIT_ID
): Promise<void> {
  activeRewardType = rewardType || 'revive';
  pendingRewardToGrant = null;

  if (!Capacitor.isNativePlatform()) {
    const fallbackReward = activeRewardType;
    activeRewardType = null;
    triggerRewardCallback(fallbackReward);
    return;
  }

  try {
    await initAdMob();
    await prepareRewardedAd(adUnitId);
    await AdMob.showRewardVideoAd();
  } catch (err) {
    console.error('Rewarded ad error:', err);
    activeRewardType = null;
    pendingRewardToGrant = null;
  }
}

if (typeof window !== 'undefined') {
  window.showRewardedAd = showRewardedAd;
  window.showMobileRewardedAd = showRewardedAd;
  if (Capacitor.isNativePlatform()) {
    initAdMob()
      .then(() => prepareRewardedAd())
      .catch(() => {});
  }
}
