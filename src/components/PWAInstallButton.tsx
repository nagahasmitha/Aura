import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#8B7CF6]/30 bg-[#8B7CF6]/10 text-[#4B3CC4] dark:text-[#C4B8FF] font-medium transition-colors hover:bg-[#8B7CF6]/20 whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3 py-2 text-xs min-h-[38px]' : 'w-full px-4 py-2.5 text-sm min-h-[44px]'
        }`}
        aria-label="Install AURA app"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{compact ? 'Install' : isIOS ? 'Install on iPhone / iPad' : 'Install AURA App'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-sm rounded-3xl aura-surface p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <h3 id="pwa-guide-title" className="text-xl font-medium text-[#13162B] dark:text-[#F5F2EA]">
                Add AURA to Home Screen
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#575B75] dark:text-[#B8B3CF] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                aria-label="Close install instructions"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-[#4A4E69] dark:text-[#C7C2DC] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[#8B7CF6] mt-0.5">1.</span>
                  <span>
                    Tap the <strong className="inline-flex items-center gap-1"><Share className="w-3.5 h-3.5" /> Share</strong> button in Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[#8B7CF6] mt-0.5">2.</span>
                  <span>Scroll down and select <strong>Add to Home Screen</strong>.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[#8B7CF6] mt-0.5">3.</span>
                  <span>Launch AURA from your home screen for standalone mode and iOS web notifications.</span>
                </li>
              </ol>
            ) : (
              <p className="mt-3 text-sm text-[#4A4E69] dark:text-[#C7C2DC] leading-relaxed">
                Open your browser menu (Chrome, Edge, or Safari) and choose <strong>Install app</strong> or{' '}
                <strong>Add to Home Screen</strong> to use AURA like a native app with offline caching.
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-sm font-medium hover:opacity-95 transition-opacity cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      className="fixed bottom-20 lg:bottom-5 left-4 right-4 sm:right-auto z-50 flex items-center gap-2.5 rounded-2xl border border-[#E8C98F]/40 bg-[#1B1626] px-4 py-2.5 text-xs font-medium text-[#F5F2EA] shadow-xl"
      role="status"
      aria-live="polite"
    >
      <WifiOff className="w-4 h-4 text-[#E8C98F] shrink-0" />
      <span>Offline mode — viewing your saved local workspace.</span>
    </div>
  );
};
