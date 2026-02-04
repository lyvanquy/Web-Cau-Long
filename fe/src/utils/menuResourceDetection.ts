/**
 * Auto-detection utilities for menu resources
 * Automatically detect resources from AdminLayout menu items
 */

interface MenuResourceOption {
  value: string;
  label: string;
  description: string;
  category: string;
  source: 'standard' | 'auto-detected';
}

// Menu items that should be excluded from auto-detection
const EXCLUDED_MENU_KEYS = [
  'dashboard', // Dashboard is special, not a resource
];

// Category mapping for auto-detected resources
const AUTO_CATEGORY_MAPPING: Record<string, string> = {
  // Business & Commerce
  products: 'business',
  categories: 'business', 
  orders: 'business',
  vouchers: 'operations',
  
  // User Management
  users: 'users',
  roles: 'users',
  
  // Content Management
  news: 'content',
  
  // Operations
  contacts: 'operations',
  'warranty-packages': 'operations',
  tracking: 'operations',
  
  // Analytics
  analytics: 'analytics',
  
  // Auto-detected will use 'auto-detected' category by default
};

/**
 * Extract menu resources from admin navigation items
 */
export const getMenuResourcesFromNavigation = (): MenuResourceOption[] => {
  // This would ideally import from AdminLayout, but to avoid circular deps,
  // we'll define the menu structure here or extract it to a shared config
  
  // For now, we'll create a function that can be called with menu items
  return [];
};

/**
 * Detect resources from admin menu items
 */
export const detectMenuResources = (adminNavItems: any[]): MenuResourceOption[] => {
  const detectedResources: MenuResourceOption[] = [];
  
  const processMenuItem = (item: any) => {
    // Skip excluded items
    if (EXCLUDED_MENU_KEYS.includes(item.key)) {
      return;
    }
    
    // Skip items that are just navigation containers
    if (item.children && item.children.length > 0) {
      // Process children
      item.children.forEach(processMenuItem);
      return;
    }
    
    // Only process items with paths (actual menu items)
    if (item.path) {
      const resourceKey = item.key;
      const resourceLabel = item.label;
      
      // Determine category
      const category = AUTO_CATEGORY_MAPPING[resourceKey] || 'auto-detected';
      
      detectedResources.push({
        value: resourceKey,
        label: resourceLabel,
        description: `Quản lý ${resourceLabel.toLowerCase()}`,
        category: category,
        source: 'auto-detected'
      });
    }
  };
  
  adminNavItems.forEach(processMenuItem);
  
  return detectedResources;
};

/**
 * Get missing permissions for menu items
 */
export const getMissingPermissionsForMenus = (
  adminNavItems: any[], 
  existingPermissions: Array<{resource: string, action: string}>
): string[] => {
  const menuResources = detectMenuResources(adminNavItems);
  const existingResourcesWithReadPermission = existingPermissions
    .filter(p => p.action === 'read')
    .map(p => p.resource);
  
  return menuResources
    .map(menu => menu.value)
    .filter(resource => !existingResourcesWithReadPermission.includes(resource));
};

/**
 * Generate permission suggestions for missing menu resources
 */
export const generatePermissionSuggestionsForMenus = (
  missingResources: string[],
  menuItems: any[]
): Array<{resource: string, action: string, description: string}> => {
  const suggestions: Array<{resource: string, action: string, description: string}> = [];
  
  missingResources.forEach(resource => {
    const menuItem = findMenuItemByKey(menuItems, resource);
    const resourceLabel = menuItem?.label || resource;
    
    // Essential permissions for menu items
    const essentialActions = [
      {
        action: 'read',
        description: `Xem danh sách ${resourceLabel.toLowerCase()}`
      },
      {
        action: 'create', 
        description: `Tạo ${resourceLabel.toLowerCase()} mới`
      },
      {
        action: 'update',
        description: `Cập nhật ${resourceLabel.toLowerCase()}`
      },
      {
        action: 'delete',
        description: `Xóa ${resourceLabel.toLowerCase()}`
      }
    ];
    
    essentialActions.forEach(({action, description}) => {
      suggestions.push({
        resource,
        action,
        description
      });
    });
  });
  
  return suggestions;
};

/**
 * Helper to find menu item by key
 */
const findMenuItemByKey = (menuItems: any[], key: string): any => {
  for (const item of menuItems) {
    if (item.key === key) {
      return item;
    }
    if (item.children) {
      const found = findMenuItemByKey(item.children, key);
      if (found) return found;
    }
  }
  return null;
};

/**
 * Suggest resource category based on resource name
 */
export const suggestResourceCategory = (resourceName: string): string => {
  // Business patterns
  if (['product', 'order', 'sale', 'inventory', 'catalog'].some(pattern => 
    resourceName.toLowerCase().includes(pattern))) {
    return 'business';
  }
  
  // User patterns
  if (['user', 'role', 'permission', 'auth', 'account'].some(pattern => 
    resourceName.toLowerCase().includes(pattern))) {
    return 'users';
  }
  
  // Content patterns
  if (['news', 'article', 'blog', 'post', 'content', 'page'].some(pattern => 
    resourceName.toLowerCase().includes(pattern))) {
    return 'content';
  }
  
  // Operations patterns
  if (['contact', 'support', 'ticket', 'voucher', 'promotion', 'campaign', 'warranty'].some(pattern => 
    resourceName.toLowerCase().includes(pattern))) {
    return 'operations';
  }
  
  // Analytics patterns
  if (['analytic', 'report', 'statistic', 'dashboard', 'metric'].some(pattern => 
    resourceName.toLowerCase().includes(pattern))) {
    return 'analytics';
  }
  
  return 'auto-detected';
};