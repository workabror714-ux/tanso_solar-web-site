import React, { useState, useEffect } from 'react';
import { DataProvider, useData } from './context/DataContext';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AdminLayout } from './components/AdminLayout';
import { AdminDashboardHome } from './pages/AdminDashboardHome';
import { AdminAnalytics } from './pages/AdminAnalytics';
import { AdminLeads } from './pages/AdminLeads';
import { AdminProducts } from './pages/AdminProducts';
import { AdminCategories } from './pages/AdminCategories';
import { AdminBanners } from './pages/AdminBanners';
import { AdminServices } from './pages/AdminServices';
import { AdminProjects } from './pages/AdminProjects';
import { AdminPartners } from './pages/AdminPartners';
import { AdminCertificates } from './pages/AdminCertificates';
import { AdminMedia } from './pages/AdminMedia';
import { AdminSettings } from './pages/AdminSettings';
import { AdminLogin } from './pages/AdminLogin';

const AdminRouter: React.FC = () => {
  const { isAuthenticated, logout } = useAuth();
  const { hasLoaded, isLoading: dataLoading, loadError, refresh } = useData();
  const [currentPath, setCurrentPath] = useState<string>(window.location.pathname || '/admin');

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Load live data as soon as there is an authenticated session: on page
  // load/refresh with a saved session, and right after a fresh login. A
  // rejected key (e.g. ADMIN_API_KEY was changed) sends the user back to
  // the login screen instead of showing anything stale.
  useEffect(() => {
    if (!isAuthenticated) return;
    refresh().then((result) => {
      if (result === 'unauthorized') logout();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo(0, 0);
  };

  if (!isAuthenticated) {
    return <AdminLogin onNavigate={navigate} />;
  }

  if (!hasLoaded && loadError && !dataLoading) {
    return (
      <div className="min-h-screen bg-[#111111] flex flex-col items-center justify-center gap-4 text-white px-6 text-center">
        <span className="text-sm text-gray-300">Ma'lumotlarni yuklab bo'lmadi / Не удалось загрузить данные</span>
        <button
          type="button"
          onClick={() => refresh().then((r) => { if (r === 'unauthorized') logout(); })}
          className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs uppercase tracking-wider font-semibold"
        >
          Qayta urinish / Повторить
        </button>
      </div>
    );
  }

  if (!hasLoaded) {
    return (
      <div className="min-h-screen bg-[#111111] flex items-center justify-center text-white">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs uppercase tracking-wider font-semibold">Загрузка...</span>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (currentPath) {
      case '/admin/analytics':
        return <AdminAnalytics />;
      case '/admin/leads':
        return <AdminLeads />;
      case '/admin/products':
        return <AdminProducts />;
      case '/admin/categories':
        return <AdminCategories />;
      case '/admin/banners':
        return <AdminBanners />;
      case '/admin/services':
        return <AdminServices />;
      case '/admin/projects':
        return <AdminProjects />;
      case '/admin/partners':
        return <AdminPartners />;
      case '/admin/certificates':
        return <AdminCertificates />;
      case '/admin/media':
        return <AdminMedia />;
      case '/admin/settings':
        return <AdminSettings />;
      case '/admin':
      default:
        return <AdminDashboardHome onNavigate={navigate} />;
    }
  };

  return (
    <AdminLayout currentPath={currentPath} onNavigate={navigate}>
      {renderContent()}
    </AdminLayout>
  );
};

export function App() {
  return (
    <LanguageProvider>
      <DataProvider>
        <AuthProvider>
          <AdminRouter />
        </AuthProvider>
      </DataProvider>
    </LanguageProvider>
  );
}

export default App;
