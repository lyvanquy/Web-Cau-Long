import React from 'react';
import { Navigate } from 'react-router-dom';
import { usePermissions } from '@/hooks/usePermissions';
import LoadingSpinner from '@/components/common/LoadingSpinner';

interface ProtectedAdminRouteProps {
  /** Resource name (e.g., 'products', 'categories') */
  resource: string;
  /** Action name (e.g., 'read', 'update', 'delete') */
  action: string;
  /** Children to render if permission is granted */
  children: React.ReactNode;
}

/**
 * Route protection wrapper that checks if user has specific permissions
 * before allowing access to admin pages
 * 
 * @example
 * // Protect products page - requires products:read permission
 * <ProtectedAdminRoute resource="products" action="read">
 *   <ProductsPage />
 * </ProtectedAdminRoute>
 * 
 * @example
 * // Protect user management - requires users:read permission
 * <ProtectedAdminRoute resource="users" action="read">
 *   <UsersPage />
 * </ProtectedAdminRoute>
 */
const ProtectedAdminRoute: React.FC<ProtectedAdminRouteProps> = ({
  resource,
  action,
  children,
}) => {
  const { hasPermission, isLoading, canAccessAdmin, error } = usePermissions();

  // Show loading while permissions are being fetched
  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  // First check if user can access admin panel at all
  if (!canAccessAdmin()) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Then check if user has the specific required permission
  if (!hasPermission(resource, action)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return <>{children}</>;
};

export default ProtectedAdminRoute;