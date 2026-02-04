import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Button from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';

const UnauthorizedPage: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, token } = useAuth();
  const { canAccessAdmin, isLoading: permissionsLoading } = usePermissions();

  // ✅ Auto-redirect if user has valid credentials and admin access
  useEffect(() => {
    // Check if user came from admin page
    const fromAdminPage = location.state?.from?.pathname?.startsWith('/admin');
    
    // Get user data from multiple sources
    const hasToken = !!token || !!localStorage.getItem('token');
    const hasUser = !!user;
    
    let localStorageUser = null;
    try {
      const userStr = localStorage.getItem('user');
      localStorageUser = userStr ? JSON.parse(userStr) : null;
    } catch (e) {
      console.error('Error parsing localStorage user:', e);
    }

    // If we have auth data, try checking admin access after a delay
    if (hasToken && (hasUser || localStorageUser)) {
      const checkAdminAccess = () => {
        // If can access admin or is legacy admin, redirect back
        if (canAccessAdmin() || user?.role === 'admin' || localStorageUser?.role === 'admin') {
          const targetPath = fromAdminPage ? location.state.from.pathname : '/admin/dashboard';
          navigate(targetPath, { replace: true });
          return true;
        }
        return false;
      };
      
      // Try immediately
      if (checkAdminAccess()) return;
      
      // If permissions are loading, wait and try again
      if (permissionsLoading) {
        const timer = setTimeout(() => {
          checkAdminAccess();
        }, 2000);
        
        return () => clearTimeout(timer);
      }
    }
  }, [user, token, permissionsLoading, canAccessAdmin, navigate, location]);


  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-md mx-auto text-center">
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-md p-8">
          <div className="text-center mb-8">
            <div className="mx-auto w-24 h-24 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-12 w-12 text-red-600 dark:text-red-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100 mb-2">
              {t('unauthorized.title')}
            </h1>
            <p className="text-neutral-600 dark:text-neutral-400 mb-6">
              {t('unauthorized.message')}
            </p>
          </div>

          <div className="space-y-4">
            <Link to="/">
              <Button variant="primary" size="lg" fullWidth>
                {t('unauthorized.goHome')}
              </Button>
            </Link>

            <Link to="/login">
              <Button variant="secondary" size="lg" fullWidth>
                {t('unauthorized.login')}
              </Button>
            </Link>

          </div>
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
