import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setTheme, setColorTheme } from '@/app/store/slices/themeSlice';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import { ClientSidebar } from './ClientSidebar';
import { ClientTopbar } from './ClientTopbar';
import { useAdminUi } from '@/app/providers/AdminUiProvider';
import { UniversalDrawerContainer } from '@/shared/components/overlays';
import { ClientBottomNav } from './ClientBottomNav';
import { InstallPrompt } from '@/shared/features/pwa/InstallPrompt';
import { OfflineBar } from '@/shared/features/pwa/OfflineBar';
import { UpdateBanner } from '@/shared/features/app-update/UpdateBanner';
import { AnnouncementPopup } from '@/client/features/announcements/AnnouncementPopup';

// Bump the suffix to roll a new default out to everyone once.
const DEFAULT_THEME_FLAG = 'client-default-theme-v1';

export function ClientLayout() {
  const dispatch = useDispatch();
  useEffect(() => {
    try {
      if (localStorage.getItem(DEFAULT_THEME_FLAG)) return;
      dispatch(setTheme('light'));
      dispatch(setColorTheme('indigo'));
      localStorage.setItem(DEFAULT_THEME_FLAG, '1');
    } catch { /* storage unavailable: the path-based default still applies */ }
  }, [dispatch]);
  const { collapsed, isMobile, setCollapsed, theme, toggleTheme } = useAdminUi();

  return (
    <div className="min-h-screen bg-bg text-text transition-colors duration-500 overflow-x-clip">
      <ScrollRestoration />
      {/* Mobile overlay */}
      {isMobile && !collapsed && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90] animate-fade-in"
          onClick={() => setCollapsed(true)}
        />
      )}

      <ClientSidebar collapsed={collapsed} isMobile={isMobile} />

      <div
        className="flex flex-col min-h-screen relative"
        style={{
          paddingLeft: isMobile ? '0' : (collapsed ? '68px' : '248px'),
          transition: 'padding-left 0.4s cubic-bezier(0.16,1,0.3,1)',
        }}
      >
        <OfflineBar />
        <ClientTopbar
          theme={theme}
          toggleTheme={toggleTheme}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
        />

        <main className="flex-1 p-4 pb-28 md:p-8 md:pb-8 max-w-[1720px] w-full mx-auto animate-fade-in relative z-10">
          <Outlet />
        </main>
      </div>
      <UniversalDrawerContainer />
      {isMobile && <ClientBottomNav />}
      <InstallPrompt />
      <UpdateBanner />
      <AnnouncementPopup />
    </div>
  );
}
