// Menu permission mapping cho admin sidebar
export interface MenuPermissionConfig {
  key: string;
  path: string;
  label: string;
  requiredPermissions: string[]; // Format: "resource:action"
  icon: React.ReactNode;
}

// Mapping giữa menu items và required permissions
export const MENU_PERMISSIONS = {
  dashboard: ['dashboard:read'],
  products: ['products:read'], 
  categories: ['categories:read'],
  orders: ['orders:read'],
  users: ['users:read'],
  news: ['news:read'],
  'warranty-packages': ['warranty:read'], 
  vouchers: ['vouchers:read'],
  tracking: ['orders:read'], // Tracking cần quyền đọc đơn hàng
  contacts: ['contacts:read'],
  roles: ['roles:read'], // Chỉ những role có quyền quản lý roles mới thấy
  analytics: ['analytics:read']
};

// Helper function để check permission format
export const formatPermission = (resource: string, action: string): string => {
  return `${resource}:${action}`;
};

// Get required permissions for a menu key
export const getRequiredPermissions = (menuKey: string): string[] => {
  return MENU_PERMISSIONS[menuKey as keyof typeof MENU_PERMISSIONS] || [];
};