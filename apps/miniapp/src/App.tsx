import React, { useEffect, useState } from 'react';
import { Product } from '@tanso/shared/types';
import { TelegramProvider, useTelegram } from './context/TelegramContext';
import { CartProvider } from './context/CartContext';
import { MiniDataProvider, useMiniData } from './context/MiniDataContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { BottomNav, TabKey } from './components/BottomNav';
import { CatalogPage } from './pages/CatalogPage';
import { ProductPage } from './pages/ProductPage';
import { CartPage } from './pages/CartPage';
import { ContactPage } from './pages/ContactPage';
import { ProfilePage } from './pages/ProfilePage';

const MiniAppShell: React.FC = () => {
  const [tab, setTab] = useState<TabKey>('catalog');
  const [openProduct, setOpenProduct] = useState<Product | null>(null);
  const { webApp } = useTelegram();
  const { hasLoaded, isLoading, loadError, refresh } = useMiniData();
  const { t } = useLanguage();

  // Telegram's native BackButton closes the product detail view when open,
  // mirroring how a normal browser back-button/swipe would behave.
  useEffect(() => {
    if (!webApp?.BackButton) return;

    const handleBack = () => setOpenProduct(null);

    if (openProduct) {
      webApp.BackButton.show();
      webApp.BackButton.onClick(handleBack);
    } else {
      webApp.BackButton.hide();
    }

    return () => {
      webApp.BackButton.offClick?.(handleBack);
    };
  }, [openProduct, webApp]);

  const goToTab = (nextTab: TabKey) => {
    setOpenProduct(null);
    setTab(nextTab);
  };

  // Nothing is rendered from data until the live API answered — no flash
  // of the bundled demo catalog on refresh.
  if (!hasLoaded) {
    return (
      <div className="min-h-screen bg-[var(--paper)] flex flex-col items-center justify-center gap-4 px-6 text-center">
        {loadError && !isLoading ? (
          <>
            <p className="text-sm text-[var(--muted)]">{t('loadFailed')}</p>
            <button type="button" onClick={() => refresh()} className="btn-primary">
              {t('retry')}
            </button>
          </>
        ) : (
          <>
            <div className="w-8 h-8 border-[3px] border-[var(--teal)] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-[var(--muted)]">{t('loadingData')}</p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--paper)]">
      {openProduct ? (
        <ProductPage
          product={openProduct}
          onBack={() => setOpenProduct(null)}
          onGoToCart={() => goToTab('cart')}
        />
      ) : (
        <>
          {tab === 'catalog' && <CatalogPage onOpenProduct={setOpenProduct} />}
          {tab === 'cart' && <CartPage onBrowse={() => goToTab('catalog')} />}
          {tab === 'contact' && <ContactPage />}
          {tab === 'profile' && <ProfilePage />}
          <BottomNav active={tab} onChange={goToTab} />
        </>
      )}
    </div>
  );
};

const MiniApp: React.FC = () => {
  return (
    <TelegramProvider>
      <LanguageProvider>
        <MiniDataProvider>
          <CartProvider>
            <MiniAppShell />
          </CartProvider>
        </MiniDataProvider>
      </LanguageProvider>
    </TelegramProvider>
  );
};

export default MiniApp;
