import { ReactNode, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { useGetCurrentUserQuery } from '@/services/authApi';
import { usePermissions } from '@/hooks/usePermissions';
import LoadingSpinner from '@/components/common/LoadingSpinner';


interface AdminRouteProps {
  children: ReactNode;
}

const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const { isAuthenticated, user, token } = useSelector(
    (state: RootState) => state.auth
  );
  const location = useLocation();
  const [loadingTimeout, setLoadingTimeout] = useState(false);


  // Add timeout to prevent infinite loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoadingTimeout(true);
    }, 15000); // 15 second timeout

    return () => clearTimeout(timer);
  }, []);
  
  // Use permissions hook to check admin access
  const { canAccessAdmin, isLoading: permissionsLoading, error: permissionsError, permissions, role } = usePermissions();
  
  const canAccess = canAccessAdmin();


  // If no token, redirect to login
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If we have token but no user info, fetch user info
  const shouldFetchUser = token && !user;
  const {
    data: currentUser,
    isLoading,
    error,
  } = useGetCurrentUserQuery(undefined, {
    skip: !shouldFetchUser,
  });

  // ✅ Key fix: Wait for both user restoration AND permissions
  // Don't proceed until we have complete auth state
  const isAuthStateReady = token && (user || !isAuthenticated || currentUser);
  const hasUserData = !!(user || currentUser || localStorageUser);
  
  // Critical: If user exists but permissions not loaded yet, show loading
  // Wait for permissions to be properly loaded before proceeding
  const hasPermissionsData = permissions.length > 0 || role !== null || !!permissionsError;
  const shouldShowLoading = !isAuthStateReady || 
    ((shouldFetchUser && isLoading) || 
    (hasUserData && (!hasPermissionsData || permissionsLoading) && !loadingTimeout));
  
  if (shouldShowLoading && !loadingTimeout) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-900">
        <div className="text-center">
          <LoadingSpinner size="large" />
          <p className="mt-4 text-neutral-600 dark:text-neutral-400">
            Đang khôi phục phiên đăng nhập...
          </p>
        </div>
      </div>
    );
  }

  // If fetch failed, redirect to login
  if (error) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Use currentUser from API if available, otherwise use user from state, fallback to localStorage  
  const localStorageUser = (() => {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  })();
  
  const userToCheck = currentUser || user || localStorageUser;
  

  if (!isAuthenticated && !currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check if user can access admin panel (using permissions)
  // Only block if permissions are fully loaded and user definitely has no access
  // If there's a permissions error or timeout, fallback to legacy admin check
  const shouldCheckPermissions = (!permissionsLoading || loadingTimeout) && !permissionsError;
  const hasPermissionAccess = canAccess;
  
  if (shouldCheckPermissions && !hasPermissionAccess) {
    // Fallback: Check if user is legacy admin
    const isLegacyAdmin = userToCheck?.role === 'admin';
    
    if (!isLegacyAdmin) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  // ✅ If user was on admin page and got redirected to unauthorized,
  // redirect them back to admin if they have access
  const wasOnAdminPage = location.state?.from?.pathname?.startsWith('/admin');
  if (wasOnAdminPage && (hasPermissionAccess || userToCheck?.role === 'admin')) {
    return <Navigate to={location.state.from.pathname} replace />;
  }
  return <>{children}</>;
};

export default AdminRoute;
