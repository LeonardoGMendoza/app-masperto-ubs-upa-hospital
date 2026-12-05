import { AdMob, BannerAdSize, BannerAdPosition } from '@capacitor-community/admob';
import { Capacitor } from '@capacitor/core';

// IDs DE TESTE do Google. Troque pelos seus quando criar o app no AdMob.
const BANNER_ID = 'ca-app-pub-3940256099942544/6300978111';
const MODO_TESTE = true;

export async function iniciarAnuncios() {
  // No navegador / GitHub Pages o AdMob nao existe
  if (!Capacitor.isNativePlatform()) return;
  try {
    await AdMob.initialize();
    await AdMob.showBanner({
      adId: BANNER_ID,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
      isTesting: MODO_TESTE,
    });
  } catch (e) {
    console.error('Erro AdMob:', e);
  }
}
