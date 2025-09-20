import { app, dialog } from 'electron';
import { autoUpdater, UpdateInfo } from 'electron-updater';
import { getBranding } from 'branding/runtime.js';
import type { BrandingRuntimeConfig } from 'branding/runtime.js';
import { emitMainProcessError } from '../backend/helpers';
import { Main } from '../main';
import { isNetworkError } from './helpers';

export default function registerAutoUpdaterListeners(main: Main) {
  const brand = getBranding();
  autoUpdater.autoDownload = false;
  autoUpdater.allowPrerelease = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('error', (error) => {
    if (!main.checkedForUpdate) {
      main.checkedForUpdate = true;
    }

    if (isNetworkError(error)) {
      return;
    }

    emitMainProcessError(error);
  });

  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  autoUpdater.on('update-available', async (info: UpdateInfo) => {
    const currentVersion = app.getVersion();
    const nextVersion = info.version;
    const isCurrentBeta = currentVersion.includes('beta');
    const isNextBeta = nextVersion.includes('beta');

    let downloadUpdate = true;
    if (!isCurrentBeta && isNextBeta) {
      const option = await dialog.showMessageBox({
        type: 'info',
        title: 'Update Available',
        message: `Download version ${nextVersion}?`,
        buttons: ['Yes', 'No'],
      });

      downloadUpdate = option.response === 0;
    }

    if (!downloadUpdate) {
      return;
    }

    await autoUpdater.downloadUpdate();
  });

  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  autoUpdater.on('update-downloaded', async () => {
    const restartTemplate =
      brand.copy?.updateRestartMessage ??
      'Restart ${productName} to install update?';
    const restartMessage = formatBrandMessage(restartTemplate, brand);
    const option = await dialog.showMessageBox({
      type: 'info',
      title: 'Update Downloaded',
      message: restartMessage,
      buttons: ['Yes', 'No'],
    });

    if (option.response === 1) {
      return;
    }

    autoUpdater.quitAndInstall();
  });
}

function formatBrandMessage(
  template: string,
  brand: BrandingRuntimeConfig
): string {
  const tokenMap: Record<string, string> = {
    productName: brand.productName,
    shortName: brand.shortName ?? brand.productName,
    companyName: brand.companyName ?? brand.productName,
    publisherName: brand.publisherName ?? brand.companyName ?? brand.productName,
  };

  return template.replace(/\$\{([^}]+)\}/g, (_, key) => {
    const value = tokenMap[String(key).trim()];
    return value ?? '';
  });
}
