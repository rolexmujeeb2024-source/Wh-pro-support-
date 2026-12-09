import React from 'react';
import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/usePWAInstall';
import type {TranslationDictionary} from '../i18n/translations';

export const OfflineIndicator: React.FC<{t: TranslationDictionary}> = ({t}) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 lg:bottom-5 start-4 z-40 flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-950/95 px-3.5 py-2 text-xs font-medium text-amber-200 shadow-lg backdrop-blur"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-amber-400" />
      <span>{t.pwa.offlineNotice}</span>
    </div>
  );
};
