import React from 'react';
import { Skeleton } from 'antd';
import { usePermissions } from '@/hooks/usePermissions';

interface PermissionWrapperProps {
  /** Resource name (e.g., 'products', 'categories') */
  resource: string;
  /** Action name (e.g., 'create', 'update', 'delete') */
  action: string;
  /** Children to render if permission is granted */
  children: React.ReactNode;
  /** Fallback content to render if permission is denied */
  fallback?: React.ReactNode;
}

/**
 * Wrapper component that conditionally renders children based on user permissions
 * 
 * @example
 * // Only show create button if user has products:create permission
 * <PermissionWrapper resource="products" action="create">
 *   <Button>Create Product</Button>
 * </PermissionWrapper>
 * 
 * @example
 * // Show different content for users without permission
 * <PermissionWrapper 
 *   resource="users" 
 *   action="delete" 
 *   fallback={<Button disabled>No Permission</Button>}
 * >
 *   <Button danger>Delete User</Button>
 * </PermissionWrapper>
 */
const PermissionWrapper: React.FC<PermissionWrapperProps> = ({
  resource,
  action,
  children,
  fallback = null,
}) => {
  const { hasPermission, isLoading } = usePermissions();

  // ✅ While loading, show children but in disabled state
  if (isLoading) {
    // If children is a React element, clone it with disabled state
    if (React.isValidElement(children)) {
      return React.cloneElement(children as React.ReactElement<any>, {
        loading: true,
        disabled: true,
      });
    }
    return <Skeleton.Button size="small" active />;
  }

  // Check if user has the required permission
  const hasRequiredPermission = hasPermission(resource, action);

  if (hasRequiredPermission) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
};

export default PermissionWrapper;