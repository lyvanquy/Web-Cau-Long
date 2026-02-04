// Standard Resources trong hệ thống
export const STANDARD_RESOURCES = {
  // Core Business
  products: {
    label: 'Sản phẩm',
    description: 'Quản lý sản phẩm và thông tin sản phẩm',
    category: 'business'
  },
  categories: {
    label: 'Danh mục', 
    description: 'Quản lý danh mục sản phẩm',
    category: 'business'
  },
  orders: {
    label: 'Đơn hàng',
    description: 'Quản lý đơn hàng và xử lý giao dịch',
    category: 'business'
  },
  
  // Users & Access
  users: {
    label: 'Người dùng',
    description: 'Quản lý tài khoản người dùng',
    category: 'users'
  },
  roles: {
    label: 'Vai trò & Quyền hạn',
    description: 'Quản lý phân quyền hệ thống',
    category: 'users'
  },
  
  // Content
  news: {
    label: 'Tin tức',
    description: 'Quản lý bài viết và tin tức',
    category: 'content'
  },
  
  // Operations
  contacts: {
    label: 'Liên hệ',
    description: 'Quản lý yêu cầu liên hệ từ khách hàng',
    category: 'operations'
  },
  vouchers: {
    label: 'Mã giảm giá',
    description: 'Quản lý voucher và khuyến mãi',
    category: 'operations'
  },
  warranty: {
    label: 'Bảo hành',
    description: 'Quản lý gói bảo hành',
    category: 'operations'
  },
  
  // Analytics
  analytics: {
    label: 'Thống kê & Phân tích',
    description: 'Xem báo cáo và thống kê hệ thống',
    category: 'analytics'
  },
  dashboard: {
    label: 'Bảng điều khiển',
    description: 'Truy cập dashboard admin',
    category: 'analytics'
  },
} as const;

// Standard Actions
export const STANDARD_ACTIONS = {
  create: {
    label: 'Tạo mới',
    description: 'Tạo/thêm mới đối tượng',
    level: 'write'
  },
  read: {
    label: 'Xem/Đọc', 
    description: 'Xem danh sách và chi tiết',
    level: 'read'
  },
  update: {
    label: 'Cập nhật',
    description: 'Chỉnh sửa/cập nhật đối tượng',
    level: 'write'
  },
  delete: {
    label: 'Xóa',
    description: 'Xóa đối tượng khỏi hệ thống',
    level: 'write'
  },
  assign: {
    label: 'Gán/Phân công',
    description: 'Gán quyền hoặc phân công nhiệm vụ',
    level: 'manage'
  },
  manage: {
    label: 'Quản lý toàn bộ',
    description: 'Quyền cao nhất - bao gồm tất cả actions',
    level: 'manage'
  },
  approve: {
    label: 'Phê duyệt',
    description: 'Phê duyệt/từ chối yêu cầu',
    level: 'manage'
  },
  export: {
    label: 'Xuất dữ liệu',
    description: 'Xuất báo cáo và dữ liệu',
    level: 'read'
  }
} as const;

// Permission Templates cho common resources
export const PERMISSION_TEMPLATES = {
  full_access: {
    label: 'Toàn quyền',
    description: 'Tất cả quyền (CRUD + manage)',
    actions: ['create', 'read', 'update', 'delete', 'manage']
  },
  editor: {
    label: 'Biên tập viên', 
    description: 'Tạo, đọc, cập nhật (không xóa)',
    actions: ['create', 'read', 'update']
  },
  viewer: {
    label: 'Chỉ xem',
    description: 'Chỉ được xem/đọc',
    actions: ['read']
  },
  approver: {
    label: 'Phê duyệt',
    description: 'Xem, phê duyệt, từ chối', 
    actions: ['read', 'approve']
  }
} as const;

// Helper functions
export const getResourceOptions = () => {
  return Object.entries(STANDARD_RESOURCES).map(([key, value]) => ({
    value: key,
    label: value.label,
    description: value.description,
    category: value.category
  }));
};

export const getActionOptions = () => {
  return Object.entries(STANDARD_ACTIONS).map(([key, value]) => ({
    value: key,
    label: value.label,
    description: value.description,
    level: value.level
  }));
};

export const formatPermissionName = (resource: string, action: string) => {
  const resourceInfo = STANDARD_RESOURCES[resource as keyof typeof STANDARD_RESOURCES];
  const actionInfo = STANDARD_ACTIONS[action as keyof typeof STANDARD_ACTIONS];
  
  if (resourceInfo && actionInfo) {
    return `${actionInfo.label} ${resourceInfo.label}`;
  }
  return `${resource}.${action}`;
};

export type ResourceKey = keyof typeof STANDARD_RESOURCES;
export type ActionKey = keyof typeof STANDARD_ACTIONS;

// Auto-detection integration
export interface AutoDetectedResource {
  value: string;
  label: string;
  description: string;
  category: string;
  source: 'standard' | 'auto-detected';
}

// Combined function to get both standard and auto-detected resources
export const getEnhancedResourceOptions = (autoDetectedResources: AutoDetectedResource[] = []): AutoDetectedResource[] => {
  // Get standard resources
  const standardResources = getResourceOptions().map(resource => ({
    ...resource,
    source: 'standard' as const
  }));

  // Merge with auto-detected resources, avoiding duplicates
  const existingKeys = new Set(standardResources.map(r => r.value));
  const uniqueAutoDetected = autoDetectedResources.filter(r => !existingKeys.has(r.value));

  return [...standardResources, ...uniqueAutoDetected];
};

// Helper to check if a resource is auto-detected
export const isAutoDetectedResource = (resourceKey: string): boolean => {
  return !(resourceKey in STANDARD_RESOURCES);
};

// Get missing standard permissions for auto-detected resources
export const getMissingStandardPermissions = (autoDetectedResources: string[]): Array<{resource: string, actions: string[]}> => {
  const missingPermissions: Array<{resource: string, actions: string[]}> = [];
  
  autoDetectedResources.forEach(resource => {
    if (isAutoDetectedResource(resource)) {
      // Suggest basic CRUD permissions for new resources
      missingPermissions.push({
        resource,
        actions: ['read', 'create', 'update', 'delete']
      });
    }
  });
  
  return missingPermissions;
};