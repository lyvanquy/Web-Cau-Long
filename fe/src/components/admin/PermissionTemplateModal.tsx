import React, { useState, useEffect } from 'react';
import { Modal, Select, Checkbox, Card, Typography, Space, Button, message, Alert } from 'antd';
import { FolderAddOutlined, CheckCircleOutlined, RobotOutlined } from '@ant-design/icons';
import { STANDARD_RESOURCES, PERMISSION_TEMPLATES, getResourceOptions, getActionOptions, getEnhancedResourceOptions, type AutoDetectedResource, getMissingStandardPermissions } from '@/constants/permissionConstants';
import { detectMenuResources, getMissingPermissionsForMenus, generatePermissionSuggestionsForMenus } from '@/utils/menuResourceDetection';

const { Title, Text } = Typography;
const { Option, OptGroup } = Select;

interface PermissionTemplateModalProps {
  visible: boolean;
  onCancel: () => void;
  onCreateBulkPermissions: (permissions: Array<{resource: string, action: string, description: string}>) => Promise<void>;
  existingPermissions?: Array<{resource: string, action: string}>; // Optional prop to check existing permissions
}

const PermissionTemplateModal: React.FC<PermissionTemplateModalProps> = ({
  visible,
  onCancel,
  onCreateBulkPermissions,
  existingPermissions = []
}) => {
  const [selectedResource, setSelectedResource] = useState<string>('');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [selectedActions, setSelectedActions] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [autoDetectedResources, setAutoDetectedResources] = useState<AutoDetectedResource[]>([]);
  const [missingMenuPermissions, setMissingMenuPermissions] = useState<string[]>([]);
  const [permissionSuggestions, setPermissionSuggestions] = useState<Array<{resource: string, action: string, description: string}>>([]);

  const resourceOptions = getEnhancedResourceOptions(autoDetectedResources);
  const actionOptions = getActionOptions();

  // Auto-detect menu resources on mount
  useEffect(() => {
    // Define the admin menu items (this should ideally come from a shared config)
    const adminNavItems = [
      { key: 'dashboard', path: '/admin/dashboard', label: 'Trang chủ' },
      { key: 'analytics', label: 'Thống kê', children: [
        { key: 'analytics-overview', path: '/admin/analytics', label: 'Tổng quan' },
        { key: 'analytics-customers', path: '/admin/analytics/customers', label: 'Phân Tích Khách Hàng' }
      ]},
      { key: 'products', path: '/admin/products', label: 'Sản phẩm' },
      { key: 'categories', path: '/admin/categories', label: 'Danh mục' },
      { key: 'orders', path: '/admin/orders', label: 'Đơn hàng' },
      { key: 'users', path: '/admin/users', label: 'Người dùng' },
      { key: 'news', path: '/admin/news', label: 'Tin tức' },
      { key: 'warranty-packages', path: '/admin/warranty-packages', label: 'Gói bảo hành' },
      { key: 'vouchers', path: '/admin/vouchers', label: 'Vouchers' },
      { key: 'tracking', path: '/admin/tracking', label: 'Quản Lý Tracking' },
      { key: 'contacts', path: '/admin/contacts', label: 'Liên hệ' },
      { key: 'roles', path: '/admin/roles', label: 'Quản lý Vai trò' }
    ];
    
    const detected = detectMenuResources(adminNavItems);
    setAutoDetectedResources(detected);
    
    // Calculate missing permissions for menu items
    const missingResources = getMissingPermissionsForMenus(adminNavItems, existingPermissions);
    setMissingMenuPermissions(missingResources);
    
    // Generate permission suggestions
    const suggestions = generatePermissionSuggestionsForMenus(missingResources, adminNavItems);
    setPermissionSuggestions(suggestions);
  }, [existingPermissions]);

  // Reset form when modal closes
  const handleCancel = () => {
    setSelectedResource('');
    setSelectedTemplate('');
    setSelectedActions([]);
    onCancel();
  };

  // Handle template selection
  const handleTemplateChange = (templateKey: string) => {
    setSelectedTemplate(templateKey);
    if (templateKey && PERMISSION_TEMPLATES[templateKey as keyof typeof PERMISSION_TEMPLATES]) {
      const template = PERMISSION_TEMPLATES[templateKey as keyof typeof PERMISSION_TEMPLATES];
      setSelectedActions(template.actions);
    }
  };

  // Generate permissions preview
  const getPermissionsPreview = () => {
    if (!selectedResource || selectedActions.length === 0) return [];
    
    return selectedActions.map(action => {
      const resourceInfo = STANDARD_RESOURCES[selectedResource as keyof typeof STANDARD_RESOURCES];
      const actionInfo = actionOptions.find(a => a.value === action);
      
      return {
        resource: selectedResource,
        action: action,
        description: `${actionInfo?.label} ${resourceInfo?.label}`,
        displayName: `${selectedResource}.${action}`
      };
    });
  };

  // Handle bulk create
  const handleCreateBulk = async () => {
    const permissions = getPermissionsPreview();
    if (permissions.length === 0) {
      message.warning('Vui lòng chọn tài nguyên và hành động');
      return;
    }

    try {
      setIsCreating(true);
      await onCreateBulkPermissions(permissions);
      message.success(`Đã tạo ${permissions.length} quyền hạn thành công!`);
      handleCancel();
    } catch (error) {
      console.error('Error creating bulk permissions:', error);
      message.error('Có lỗi xảy ra khi tạo quyền hạn');
    } finally {
      setIsCreating(false);
    }
  };

  // Handle applying suggested permissions for missing menu items
  const handleApplySuggestedPermissions = async () => {
    if (permissionSuggestions.length === 0) {
      message.warning('Không có gợi ý permissions để áp dụng');
      return;
    }

    try {
      setIsCreating(true);
      await onCreateBulkPermissions(permissionSuggestions);
      message.success(`Đã tạo ${permissionSuggestions.length} quyền hạn từ gợi ý thành công!`);
      handleCancel();
    } catch (error) {
      console.error('Error creating suggested permissions:', error);
      message.error('Có lỗi xảy ra khi tạo quyền hạn từ gợi ý');
    } finally {
      setIsCreating(false);
    }
  };

  const permissionsPreview = getPermissionsPreview();

  return (
    <Modal
      title={
        <div className="flex items-center gap-2">
          <FolderAddOutlined className="text-blue-600" />
          <span>Tạo Quyền hạn cho Menu/Tính năng mới</span>
        </div>
      }
      open={visible}
      onCancel={handleCancel}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          Hủy
        </Button>,
        <Button 
          key="create" 
          type="primary" 
          loading={isCreating}
          disabled={permissionsPreview.length === 0}
          onClick={handleCreateBulk}
        >
          Tạo {permissionsPreview.length} quyền hạn
        </Button>
      ]}
      width={800}
    >
      <div className="space-y-6">
        {/* Auto-detection Alert */}
        {autoDetectedResources.length > 0 && (
          <Alert
            message="Tự động phát hiện menu resources"
            description={`Đã phát hiện ${autoDetectedResources.length} tài nguyên từ menu admin. Các tài nguyên auto-detected sẽ được đánh dấu với biểu tượng 🤖`}
            type="info"
            icon={<RobotOutlined />}
            showIcon
            className="mb-4"
          />
        )}

        {/* Missing Permissions Suggestions */}
        {missingMenuPermissions.length > 0 && (
          <Card className="mb-4 bg-orange-50 border-orange-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <RobotOutlined className="text-orange-600" />
                <Text className="font-medium text-orange-800">
                  Phát hiện {missingMenuPermissions.length} menu thiếu permissions
                </Text>
              </div>
              <Button
                size="small"
                type="primary"
                ghost
                loading={isCreating}
                onClick={handleApplySuggestedPermissions}
                disabled={permissionSuggestions.length === 0}
              >
                Áp dụng tất cả ({permissionSuggestions.length})
              </Button>
            </div>
            <div className="text-sm text-orange-700 mb-2">
              <strong>Menu thiếu permissions:</strong> {missingMenuPermissions.join(', ')}
            </div>
            <div className="text-xs text-orange-600">
              Hệ thống gợi ý tạo {permissionSuggestions.length} permissions cơ bản (CRUD) cho các menu này
            </div>
          </Card>
        )}

        {/* Resource Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            1. Chọn Tài nguyên <span className="text-red-500">*</span>
          </label>
          <Select
            placeholder="Chọn tài nguyên cho menu/tính năng mới"
            value={selectedResource}
            onChange={setSelectedResource}
            style={{ width: '100%' }}
            showSearch
            optionFilterProp="children"
          >
            {Object.entries(
              resourceOptions.reduce((groups, option) => {
                const group = groups[option.category] || [];
                group.push(option);
                groups[option.category] = group;
                return groups;
              }, {} as Record<string, typeof resourceOptions>)
            ).map(([category, options]) => (
              <OptGroup key={category} label={category.toUpperCase()}>
                {options.map(option => (
                  <Option key={option.value} value={option.value}>
                    <div>
                      <div className="font-medium">
                        {option.source === 'auto-detected' && '🤖 '}
                        {option.label}
                        {option.source === 'auto-detected' && ' (auto-detected)'}
                      </div>
                      <div className="text-xs text-gray-500">{option.description}</div>
                    </div>
                  </Option>
                ))}
              </OptGroup>
            ))}
          </Select>
        </div>

        {/* Template Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            2. Chọn Template Quyền hạn
          </label>
          <Select
            placeholder="Chọn template hoặc tùy chỉnh"
            value={selectedTemplate}
            onChange={handleTemplateChange}
            style={{ width: '100%' }}
            allowClear
          >
            {Object.entries(PERMISSION_TEMPLATES).map(([key, template]) => (
              <Option key={key} value={key}>
                <div>
                  <div className="font-medium">{template.label}</div>
                  <div className="text-xs text-gray-500">{template.description}</div>
                </div>
              </Option>
            ))}
          </Select>
        </div>

        {/* Actions Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            3. Chọn Hành động <span className="text-red-500">*</span>
          </label>
          <Checkbox.Group 
            value={selectedActions} 
            onChange={setSelectedActions}
            className="w-full"
          >
            <div className="grid grid-cols-2 gap-3">
              {actionOptions.map(action => (
                <div key={action.value} className="p-3 border rounded hover:bg-gray-50">
                  <Checkbox value={action.value} className="w-full">
                    <div className="ml-2">
                      <div className="font-medium">{action.label}</div>
                      <div className="text-xs text-gray-500">{action.description}</div>
                      <div className="text-xs text-blue-600">{action.level} level</div>
                    </div>
                  </Checkbox>
                </div>
              ))}
            </div>
          </Checkbox.Group>
        </div>

        {/* Preview */}
        {permissionsPreview.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              4. Xem trước Quyền hạn sẽ tạo
            </label>
            <Card className="bg-green-50 border-green-200">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircleOutlined className="text-green-600" />
                <Text className="font-medium text-green-800">
                  Sẽ tạo {permissionsPreview.length} quyền hạn:
                </Text>
              </div>
              <div className="space-y-2">
                {permissionsPreview.map((permission, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-white rounded border">
                    <div>
                      <Text className="font-mono text-blue-600">{permission.displayName}</Text>
                      <Text className="text-gray-600 ml-2">- {permission.description}</Text>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Helper Info */}
        <Card className="bg-blue-50 border-blue-200">
          <Title level={5} className="text-blue-800 mb-2">💡 Hướng dẫn:</Title>
          <div className="text-sm text-blue-700 space-y-2">
            <div>• <strong>read</strong> permission cần có để hiện menu trong sidebar</div>
            <div>• <strong>create/update/delete</strong> cho các chức năng CRUD</div>
            <div>• <strong>manage</strong> cho quyền cao nhất (bao gồm tất cả)</div>
            <div>• <strong>export</strong> cho chức năng xuất dữ liệu</div>
          </div>
        </Card>
      </div>
    </Modal>
  );
};

export default PermissionTemplateModal;