import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  RewardAdPluginEvents,
  RewardAdOptions,
} from '@capacitor-community/admob';

declare global {
  interface Window {
    onRewardedAdComplete?: (rewardType?: string) => void;
    showRewardedAd?: (rewardType?: string) => Promise<void>;
  }
}

const TEST_REWARDED_AD_UNIT_ID = 'ca-app-pub-6479901620322601/9388519828';

let isAdMobInitialized = false;
let listenersAttached = false;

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
      const type = reward?.type || 'extra_life';
      if (typeof window.onRewardedAdComplete === 'function') {
        window.onRewardedAdComplete(type);
      }
    });

    AdMob.addListener(RewardAdPluginEvents.Dismissed, () => {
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
  rewardType: string = 'extra_life',
  adUnitId: string = TEST_REWARDED_AD_UNIT_ID
): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    if (typeof window.onRewardedAdComplete === 'function') {
      window.onRewardedAdComplete(rewardType);
    }
    return;
  }

  try {
    await initAdMob();
    await prepareRewardedAd(adUnitId);
    await AdMob.showRewardVideoAd();
  } catch (err) {
    console.error('Rewarded ad error:', err);
  }
}

if (typeof window !== 'undefined') {
  window.showRewardedAd = showRewardedAd;
}
