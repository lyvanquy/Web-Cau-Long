import React, { useState, useEffect } from "react";
import {
    Card,
    Table,
    Button,
    Modal,
    Select,
    message,
    Tag,
    Space,
    Input,
    Tabs,
    Tooltip,
    Popconfirm,
    Checkbox,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
    UserOutlined,
    SafetyOutlined,
    EditOutlined,
    DeleteOutlined,
    ReloadOutlined,
    SearchOutlined,
    PlusOutlined,
} from "@ant-design/icons";
import { usePermissions } from "@/hooks/usePermissions";
import { useAuth } from "@/hooks/useAuth";
import PermissionWrapper from "@/components/common/PermissionWrapper";
import PermissionTemplateModal from "@/components/admin/PermissionTemplateModal";
// import { adminRoleApi } from '@/services/adminRoleApi'; // Có thể dùng sau để thay thế callApiOptimized
import { useSelector } from "react-redux";
import { RootState } from "@/store";

const { TabPane } = Tabs;
const { Option } = Select;
const { Search } = Input;

interface UserWithRole {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string; // legacy role
    roleId: string | null;
    roleDetails: Role | null;
    createdAt: string;
}

interface Role {
    id: string;
    name: string;
    description: string;
    permissions: Permission[];
    createdAt: string;
}

interface Permission {
    id: string;
    resource: string;
    action: string;
    description?: string;
}

const RoleManagementComplete: React.FC = () => {
    // Permissions hook
    // const { hasPermission } = usePermissions(); // Có thể dùng sau cho permission checks

    // Get auth info
    const { user } = useAuth();
    const token = useSelector((state: RootState) => state.auth.token);

    // State
    const [users, setUsers] = useState<UserWithRole[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(false);

    // Individual loading states để tránh disable toàn bộ UI
    const [loadingStates, setLoadingStates] = useState({
        fetchingUsers: false,
        fetchingRoles: false,
        fetchingPermissions: false,
        creatingRole: false,
        editingRole: false,
        deletingRole: false,
        creatingPermission: false,
        editingPermission: false,
        deletingPermission: false,
        assigningRole: false,
        removingRole: false,
        bulkAssigning: false,
        managingPermissions: false,
    });
    const [assignModalVisible, setAssignModalVisible] = useState(false);
    const [selectedUser, setSelectedUser] = useState<UserWithRole | null>(null);
    const [selectedRole, setSelectedRole] = useState<string>("");
    const [searchText, setSearchText] = useState("");

    // Create Role Modal state
    const [createRoleModalVisible, setCreateRoleModalVisible] = useState(false);
    const [createRoleForm, setCreateRoleForm] = useState({
        name: "",
        description: "",
    });

    // Permissions state
    const [permissions, setPermissions] = useState<Permission[]>([]);
    const [createPermissionModalVisible, setCreatePermissionModalVisible] =
        useState(false);
    const [permissionTemplateModalVisible, setPermissionTemplateModalVisible] =
        useState(false);
    const [createPermissionForm, setCreatePermissionForm] = useState({
        resource: "",
        action: "",
        description: "",
    });

    // Role-Permission Management state
    const [managePermissionsModalVisible, setManagePermissionsModalVisible] =
        useState(false);
    const [selectedRoleForPermissions, setSelectedRoleForPermissions] =
        useState<Role | null>(null);
    const [selectedPermissions, setSelectedPermissions] = useState<string[]>(
        []
    );

    // Edit Role state
    const [editRoleModalVisible, setEditRoleModalVisible] = useState(false);
    const [selectedRoleForEdit, setSelectedRoleForEdit] = useState<Role | null>(
        null
    );
    const [editRoleForm, setEditRoleForm] = useState({
        name: "",
        description: "",
    });

    // Edit Permission state
    const [editPermissionModalVisible, setEditPermissionModalVisible] =
        useState(false);
    const [selectedPermissionForEdit, setSelectedPermissionForEdit] =
        useState<Permission | null>(null);
    const [editPermissionForm, setEditPermissionForm] = useState({
        resource: "",
        action: "",
        description: "",
    });

    // Bulk assign state
    const [bulkAssignModalVisible, setBulkAssignModalVisible] = useState(false);
    const [selectedUsersForBulk, setSelectedUsersForBulk] = useState<string[]>(
        []
    );
    const [bulkAssignRole, setBulkAssignRole] = useState<string>("");

    // Helper function để update loading states (cho future use)
    // const updateLoadingState = (key: keyof typeof loadingStates, value: boolean) => {
    //   setLoadingStates(prev => ({ ...prev, [key]: value }));
    // };

    // Helper function để call API với token từ Redux (optimized)
    const callApiOptimized = async (
        endpoint: string,
        method = "GET",
        body?: any
    ) => {
        if (!token) {
            throw new Error("No authentication token available");
        }

        const options: RequestInit = {
            method,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        };

        if (body && method !== "GET") {
            options.body = JSON.stringify(body);
        }

        const response = await fetch(
            `https://ecommerce-backend-k-hojkh.sevalla.app/api${endpoint}`,
            options
        );

        if (!response.ok) {
            throw new Error(
                `HTTP ${response.status}: ${await response.text()}`
            );
        }

        return response.json();
    };

    // Pagination
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 10,
        total: 0,
    });

    // Fetch users with roles
    const fetchUsersWithRoles = async (page = 1, limit = 10) => {
        try {
            setLoading(true);
            const response = await callApiOptimized(
                `/admin/roles/users-with-roles?page=${page}&limit=${limit}`
            );

            setUsers(response.data.users);
            setPagination({
                current: page,
                pageSize: limit,
                total: response.data.pagination.totalItems,
            });
        } catch (error) {
            console.error("Error fetching users:", error);
            message.error("Không thể tải danh sách người dùng");
        } finally {
            setLoading(false);
        }
    };

    // Fetch all roles
    const fetchRoles = async () => {
        try {
            const response = await callApiOptimized("/admin/roles");
            setRoles(response.data);
        } catch (error) {
            console.error("Error fetching roles:", error);
            message.error("Không thể tải danh sách vai trò");
        }
    };

    // Fetch all permissions
    const fetchPermissions = async () => {
        try {
            const response = await callApiOptimized("/admin/permissions");
            setPermissions(response.data);
        } catch (error) {
            console.error("Error fetching permissions:", error);
            message.error("Không thể tải danh sách quyền");
        }
    };

    useEffect(() => {
        fetchUsersWithRoles();
        fetchRoles();
        fetchPermissions();
    }, []);

    // Handle create role
    const handleCreateRole = async () => {
        if (!createRoleForm.name.trim()) {
            message.error("Vui lòng nhập tên vai trò");
            return;
        }

        try {
            setLoading(true);
            await callApiOptimized("/admin/roles", "POST", {
                name: createRoleForm.name.trim(),
                description: createRoleForm.description.trim(),
            });

            message.success(
                `Đã tạo vai trò "${createRoleForm.name}" thành công`
            );
            setCreateRoleModalVisible(false);
            setCreateRoleForm({ name: "", description: "" });

            // Refresh roles list
            await fetchRoles();
        } catch (error: any) {
            console.error("Error creating role:", error);
            message.error(error.message || "Không thể tạo vai trò");
        } finally {
            setLoading(false);
        }
    };

    // Handle create permission
    const handleCreatePermission = async () => {
        if (
            !createPermissionForm.resource.trim() ||
            !createPermissionForm.action.trim()
        ) {
            message.error("Vui lòng nhập tài nguyên và hành động");
            return;
        }

        try {
            setLoading(true);
            await callApiOptimized("/admin/permissions", "POST", {
                resource: createPermissionForm.resource.trim(),
                action: createPermissionForm.action.trim(),
                description: createPermissionForm.description.trim(),
            });

            message.success(
                `Đã tạo quyền "${createPermissionForm.resource}.${createPermissionForm.action}" thành công`
            );
            setCreatePermissionModalVisible(false);
            setCreatePermissionForm({
                resource: "",
                action: "",
                description: "",
            });

            // Refresh permissions list
            await fetchPermissions();
        } catch (error: any) {
            console.error("Error creating permission:", error);
            message.error(error.message || "Không thể tạo quyền");
        } finally {
            setLoading(false);
        }
    };

    // Handle bulk create permissions from template
    const handleCreateBulkPermissions = async (
        permissions: Array<{
            resource: string;
            action: string;
            description: string;
        }>
    ) => {
        try {
            setLoading(true);

            // Create permissions sequentially to handle any duplicates gracefully
            const results = [];
            for (const permission of permissions) {
                try {
                    const result = await callApiOptimized(
                        "/admin/permissions",
                        "POST",
                        {
                            resource: permission.resource.trim(),
                            action: permission.action.trim(),
                            description: permission.description.trim(),
                        }
                    );
                    results.push(result);
                } catch (error: any) {
                    // Log but don't fail the entire operation for duplicates
                    console.warn(
                        `Permission ${permission.resource}.${permission.action} might already exist:`,
                        error
                    );
                }
            }

            // Refresh permissions list
            await fetchPermissions();

            return results;
        } finally {
            setLoading(false);
        }
    };

    // Handle open manage permissions modal
    const handleManagePermissions = (role: Role) => {
        // ✅ FRONTEND ROLE PERMISSIONS PROTECTION (Updated: No Super Admin role)
        // 1. Ngăn quản lý super_admin role
        if (role.name === "super_admin") {
            message.error(
                "Super Admin role không còn được sử dụng. Hệ thống dùng Legacy Admin."
            );
            return;
        }

        // 2. Bảo vệ role hệ thống quan trọng - chỉ legacy admin
        const protectedRoles = ["system_admin", "root", "superuser", "admin"];
        if (
            protectedRoles.includes(role.name.toLowerCase()) &&
            user?.role !== "admin"
        ) {
            message.error(
                "Chỉ Legacy Admin mới có thể quản lý quyền của role hệ thống này"
            );
            return;
        }

        setSelectedRoleForPermissions(role);
        // Set current permissions của role
        const currentPermissionIds = role.permissions?.map((p) => p.id) || [];
        setSelectedPermissions(currentPermissionIds);
        setManagePermissionsModalVisible(true);
    };

    // Handle save role permissions
    const handleSaveRolePermissions = async () => {
        if (!selectedRoleForPermissions) return;

        try {
            setLoading(true);
            await callApiOptimized(
                `/admin/roles/${selectedRoleForPermissions.id}/permissions`,
                "PUT",
                {
                    permissionIds: selectedPermissions,
                }
            );

            message.success(
                `Đã cập nhật quyền cho vai trò "${selectedRoleForPermissions.name}"`
            );
            setManagePermissionsModalVisible(false);
            setSelectedRoleForPermissions(null);
            setSelectedPermissions([]);

            // Refresh roles list to get updated permissions
            await fetchRoles();
        } catch (error: any) {
            console.error("Error updating role permissions:", error);
            message.error(error.message || "Không thể cập nhật quyền");
        } finally {
            setLoading(false);
        }
    };

    // Handle edit role
    const handleEditRole = (role: Role) => {
        // ✅ FRONTEND ROLE HIERARCHY PROTECTION (Updated: No Super Admin role)
        // 1. Ngăn tạo super_admin role
        if (role.name === "super_admin") {
            message.error(
                "Super Admin role không còn được sử dụng. Hệ thống dùng Legacy Admin."
            );
            return;
        }

        // 2. Bảo vệ các role hệ thống quan trọng - chỉ legacy admin
        const protectedRoles = ["system_admin", "root", "superuser", "admin"];
        if (
            protectedRoles.includes(role.name.toLowerCase()) &&
            user?.role !== "admin"
        ) {
            message.error(
                "Chỉ Legacy Admin mới có thể chỉnh sửa role hệ thống này"
            );
            return;
        }

        setSelectedRoleForEdit(role);
        setEditRoleForm({
            name: role.name,
            description: role.description || "",
        });
        setEditRoleModalVisible(true);
    };

    // Handle save edit role
    const handleSaveEditRole = async () => {
        if (!selectedRoleForEdit || !editRoleForm.name.trim()) {
            message.error("Vui lòng nhập tên vai trò");
            return;
        }

        try {
            setLoading(true);
            await callApiOptimized(
                `/admin/roles/${selectedRoleForEdit.id}`,
                "PUT",
                {
                    name: editRoleForm.name.trim(),
                    description: editRoleForm.description.trim(),
                }
            );

            message.success(
                `Đã cập nhật vai trò "${editRoleForm.name}" thành công`
            );
            setEditRoleModalVisible(false);
            setSelectedRoleForEdit(null);
            setEditRoleForm({ name: "", description: "" });

            // Refresh roles list
            await fetchRoles();
        } catch (error: any) {
            console.error("Error updating role:", error);
            message.error(error.message || "Không thể cập nhật vai trò");
        } finally {
            setLoading(false);
        }
    };

    // Handle delete role
    const handleDeleteRole = async (role: Role) => {
        try {
            setLoading(true);
            await callApiOptimized(`/admin/roles/${role.id}`, "DELETE");

            message.success(`Đã xóa vai trò "${role.name}" thành công`);

            // Refresh roles list
            await fetchRoles();
        } catch (error: any) {
            console.error("Error deleting role:", error);

            // Parse error response
            let errorMessage = "Không thể xóa vai trò";
            try {
                const errorData = JSON.parse(
                    error.message.split("HTTP ")[1].split(": ")[1]
                );
                if (errorData.details?.usersCount > 0) {
                    // Show detailed error with action button
                    Modal.error({
                        title: "Không thể xóa vai trò",
                        content: (
                            <div>
                                <p>{errorData.message}</p>
                                <p style={{ marginTop: 8, color: "#1677ff" }}>
                                    {errorData.details.suggestion}
                                </p>
                            </div>
                        ),
                        footer: [
                            <Button
                                key="cancel"
                                onClick={() => Modal.destroyAll()}
                            >
                                Đóng
                            </Button>,
                            <Button
                                key="remove-all"
                                type="primary"
                                danger
                                onClick={() => {
                                    Modal.destroyAll();
                                    handleRemoveRoleFromAllUsers(role);
                                }}
                            >
                                Gỡ vai trò khỏi tất cả người dùng (
                                {errorData.details.usersCount})
                            </Button>,
                        ],
                    });
                    return;
                } else {
                    errorMessage = errorData.message || errorMessage;
                }
            } catch (parseError) {
                // If parsing fails, use the original error message
                errorMessage = error.message || errorMessage;
            }

            message.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    // Handle remove role from all users
    const handleRemoveRoleFromAllUsers = async (role: Role) => {
        try {
            setLoading(true);
            const response = await callApiOptimized(
                `/admin/roles/${role.id}/users`,
                "DELETE"
            );

            message.success(
                `Đã gỡ vai trò "${role.name}" khỏi ${response.data.affectedUsers} người dùng`
            );

            // Refresh users list
            await fetchUsersWithRoles(pagination.current, pagination.pageSize);

            // Now ask if user wants to delete the role
            Modal.confirm({
                title: "Xóa vai trò",
                content: `Đã gỡ vai trò khỏi tất cả người dùng. Bạn có muốn xóa vai trò "${role.name}" không?`,
                okText: "Xóa vai trò",
                cancelText: "Giữ lại",
                okType: "danger",
                onOk: () => handleDeleteRole(role),
            });
        } catch (error: any) {
            console.error("Error removing role from users:", error);
            message.error(
                error.message || "Không thể gỡ vai trò khỏi người dùng"
            );
        } finally {
            setLoading(false);
        }
    };

    // Handle edit permission
    const handleEditPermission = (permission: Permission) => {
        setSelectedPermissionForEdit(permission);
        setEditPermissionForm({
            resource: permission.resource,
            action: permission.action,
            description: permission.description || "",
        });
        setEditPermissionModalVisible(true);
    };

    // Handle save edit permission
    const handleSaveEditPermission = async () => {
        if (
            !selectedPermissionForEdit ||
            !editPermissionForm.resource.trim() ||
            !editPermissionForm.action.trim()
        ) {
            message.error("Vui lòng nhập đầy đủ thông tin");
            return;
        }

        try {
            setLoading(true);
            await callApiOptimized(
                `/admin/permissions/${selectedPermissionForEdit.id}`,
                "PUT",
                {
                    resource: editPermissionForm.resource.trim(),
                    action: editPermissionForm.action.trim(),
                    description: editPermissionForm.description.trim(),
                }
            );

            message.success(
                `Đã cập nhật quyền "${editPermissionForm.resource}.${editPermissionForm.action}" thành công`
            );
            setEditPermissionModalVisible(false);
            setSelectedPermissionForEdit(null);
            setEditPermissionForm({
                resource: "",
                action: "",
                description: "",
            });

            // Refresh permissions list
            await fetchPermissions();
        } catch (error: any) {
            console.error("Error updating permission:", error);
            message.error(error.message || "Không thể cập nhật quyền");
        } finally {
            setLoading(false);
        }
    };

    // Handle delete permission
    const handleDeletePermission = async (permission: Permission) => {
        try {
            setLoading(true);
            await callApiOptimized(
                `/admin/permissions/${permission.id}`,
                "DELETE"
            );

            message.success(
                `Đã xóa quyền "${permission.resource}.${permission.action}" thành công`
            );

            // Refresh permissions list
            await fetchPermissions();
        } catch (error: any) {
            console.error("Error deleting permission:", error);

            // Parse error response
            let errorMessage = "Không thể xóa quyền";
            try {
                const errorData = JSON.parse(
                    error.message.split("HTTP ")[1].split(": ")[1]
                );
                if (errorData.details?.rolesCount > 0) {
                    // Show detailed error with suggestion
                    Modal.error({
                        title: "Không thể xóa quyền hạn",
                        content: (
                            <div>
                                <p>{errorData.message}</p>
                                <p style={{ marginTop: 8, color: "#1677ff" }}>
                                    {errorData.details.suggestion}
                                </p>
                                <div style={{ marginTop: 8 }}>
                                    <strong>Các vai trò đang sử dụng:</strong>
                                    <p style={{ color: "#666" }}>
                                        {errorData.details.roleNames}
                                    </p>
                                </div>
                            </div>
                        ),
                    });
                    return;
                } else {
                    errorMessage = errorData.message || errorMessage;
                }
            } catch (parseError) {
                // If parsing fails, use the original error message
                errorMessage = error.message || errorMessage;
            }

            message.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    // Handle bulk assign roles
    const handleBulkAssign = async () => {
        if (selectedUsersForBulk.length === 0 || !bulkAssignRole) {
            message.error("Vui lòng chọn ít nhất một người dùng và vai trò");
            return;
        }

        try {
            setLoading(true);

            // Gọi API cho từng user
            const promises = selectedUsersForBulk.map((userId) =>
                callApiOptimized(`/admin/roles/users/${userId}/role`, "POST", {
                    roleName: bulkAssignRole,
                })
            );

            await Promise.all(promises);

            message.success(
                `Đã gán vai trò "${bulkAssignRole}" cho ${selectedUsersForBulk.length} người dùng thành công`
            );
            setBulkAssignModalVisible(false);
            setSelectedUsersForBulk([]);
            setBulkAssignRole("");

            // Refresh users list
            await fetchUsersWithRoles(pagination.current, pagination.pageSize);
        } catch (error: any) {
            console.error("Error bulk assigning roles:", error);
            message.error(error.message || "Không thể gán vai trò hàng loạt");
        } finally {
            setLoading(false);
        }
    };

    // Handle remove role from user
    const handleRemoveRole = async (user: UserWithRole) => {
        try {
            setLoading(true);
            await callApiOptimized(
                `/admin/roles/users/${user.id}/role`,
                "DELETE"
            );

            message.success(
                `Đã gỡ vai trò khỏi người dùng ${user.email} thành công`
            );

            // Refresh users list
            await fetchUsersWithRoles(pagination.current, pagination.pageSize);
        } catch (error: any) {
            console.error("Error removing role:", error);
            message.error(error.message || "Không thể gỡ vai trò");
        } finally {
            setLoading(false);
        }
    };

    // Handle role assignment
    const handleAssignRole = async () => {
        if (!selectedUser || !selectedRole) {
            message.error("Vui lòng chọn người dùng và vai trò");
            return;
        }

        try {
            setLoading(true);
            await callApiOptimized(
                `/admin/roles/users/${selectedUser.id}/role`,
                "POST",
                { roleName: selectedRole }
            );
            message.success(
                `Đã gán vai trò "${selectedRole}" cho ${selectedUser.email}`
            );
            setAssignModalVisible(false);
            setSelectedUser(null);
            setSelectedRole("");
            await fetchUsersWithRoles(pagination.current, pagination.pageSize);
        } catch (error: any) {
            console.error("Error assigning role:", error);
            message.error(
                error.response?.data?.message || "Không thể gán vai trò"
            );
        } finally {
            setLoading(false);
        }
    };

    // Filter users based on search
    const filteredUsers = users.filter(
        (user) =>
            user.email.toLowerCase().includes(searchText.toLowerCase()) ||
            `${user.firstName} ${user.lastName}`
                .toLowerCase()
                .includes(searchText.toLowerCase())
    );

    // User table columns
    const userColumns: ColumnsType<UserWithRole> = [
        {
            title: "Thông tin Người dùng",
            key: "userInfo",
            render: (_, record) => (
                <div>
                    <div style={{ fontWeight: 500 }}>{record.email}</div>
                    <div style={{ fontSize: 12, color: "#666" }}>
                        {record.firstName} {record.lastName}
                    </div>
                </div>
            ),
        },
        {
            title: "Vai trò Cũ",
            dataIndex: "role",
            key: "role",
            render: (role: string) => (
                <Tag
                    color={
                        role === "admin"
                            ? "red"
                            : role === "customer"
                              ? "blue"
                              : "default"
                    }
                >
                    {role.toUpperCase()}
                </Tag>
            ),
        },
        {
            title: "Vai trò Hiện tại",
            key: "currentRole",
            render: (_, record) => {
                if (record.roleDetails) {
                    return (
                        <div>
                            <Tag color="green">{record.roleDetails.name}</Tag>
                            <div
                                style={{
                                    fontSize: 11,
                                    color: "#666",
                                    marginTop: 4,
                                }}
                            >
                                {record.roleDetails.description}
                            </div>
                        </div>
                    );
                }
                return <Tag color="default">Chưa có vai trò</Tag>;
            },
        },
        {
            title: "Quyền hạn",
            key: "permissions",
            render: (_, record) => {
                if (record.roleDetails?.permissions) {
                    return (
                        <Tooltip
                            title={
                                <div>
                                    {record.roleDetails.permissions.map(
                                        (perm) => (
                                            <div key={perm.id}>
                                                {perm.resource}.{perm.action}
                                            </div>
                                        )
                                    )}
                                </div>
                            }
                        >
                            <Tag color="blue">
                                {record.roleDetails.permissions.length} quyền
                            </Tag>
                        </Tooltip>
                    );
                }
                return <span style={{ color: "#999" }}>Không có</span>;
            },
        },
        {
            title: "Thao tác",
            key: "actions",
            render: (_, record) => (
                <Space>
                    <PermissionWrapper resource="roles" action="update">
                        <Button
                            type="primary"
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => {
                                setSelectedUser(record);
                                setSelectedRole(record.roleDetails?.name || "");
                                setAssignModalVisible(true);
                            }}
                        >
                            Gán Vai trò
                        </Button>
                    </PermissionWrapper>
                    <PermissionWrapper resource="roles" action="update">
                        {record.roleDetails && (
                            <Popconfirm
                                title="Gỡ vai trò"
                                description={`Bạn có chắc muốn gỡ vai trò "${record.roleDetails.name}" khỏi người dùng này?`}
                                onConfirm={() => handleRemoveRole(record)}
                                okText="Gỡ"
                                cancelText="Hủy"
                                okType="danger"
                            >
                                <Button type="default" size="small" danger>
                                    Gỡ vai trò
                                </Button>
                            </Popconfirm>
                        )}
                    </PermissionWrapper>
                </Space>
            ),
        },
    ];

    // Role table columns
    const roleColumns: ColumnsType<Role> = [
        {
            title: "Tên Vai trò",
            dataIndex: "name",
            key: "name",
            render: (name: string) => (
                <Tag color="blue" className="text-sm">
                    {name}
                </Tag>
            ),
        },
        {
            title: "Mô tả",
            dataIndex: "description",
            key: "description",
        },
        {
            title: "Quyền hạn",
            key: "permissions",
            render: (_, record) => (
                <div>
                    <div style={{ fontWeight: 500 }}>
                        {record.permissions.length} quyền
                    </div>
                    <div
                        style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 4,
                            marginTop: 8,
                        }}
                    >
                        {record.permissions.slice(0, 3).map((perm) => (
                            <Tag key={perm.id} size="small" color="geekblue">
                                {perm.resource}.{perm.action}
                            </Tag>
                        ))}
                        {record.permissions.length > 3 && (
                            <Tag size="small" color="default">
                                +{record.permissions.length - 3} more
                            </Tag>
                        )}
                    </div>
                </div>
            ),
        },
        {
            title: "Ngày tạo",
            dataIndex: "createdAt",
            key: "createdAt",
            render: (date: string) =>
                new Date(date).toLocaleDateString("vi-VN"),
        },
        {
            title: "Thao tác",
            key: "actions",
            render: (_, record) => (
                <Space>
                    <PermissionWrapper resource="roles" action="update">
                        <Button
                            type="default"
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => handleEditRole(record)}
                        >
                            Sửa
                        </Button>
                    </PermissionWrapper>
                    <PermissionWrapper resource="roles" action="update">
                        <Button
                            type="primary"
                            size="small"
                            icon={<SafetyOutlined />}
                            onClick={() => handleManagePermissions(record)}
                        >
                            Quyền
                        </Button>
                    </PermissionWrapper>
                    <PermissionWrapper resource="roles" action="delete">
                        <Popconfirm
                            title="Xóa vai trò"
                            description={`Bạn có chắc muốn xóa vai trò "${record.name}"?`}
                            onConfirm={() => handleDeleteRole(record)}
                            okText="Xóa"
                            cancelText="Hủy"
                            okType="danger"
                        >
                            <Button
                                type="default"
                                size="small"
                                danger
                                icon={<DeleteOutlined />}
                            >
                                Xóa
                            </Button>
                        </Popconfirm>
                    </PermissionWrapper>
                </Space>
            ),
        },
    ];

    // Read-only Permission table columns (không có nút Sửa/Xóa)
    const readOnlyPermissionColumns: ColumnsType<Permission> = [
        {
            title: "Tài nguyên",
            dataIndex: "resource",
            key: "resource",
            render: (resource: string) => <Tag color="blue">{resource}</Tag>,
        },
        {
            title: "Hành động",
            dataIndex: "action",
            key: "action",
            render: (action: string) => <Tag color="green">{action}</Tag>,
        },
        {
            title: "Quyền",
            key: "permission",
            render: (_, record) => (
                <Tag color="purple" className="text-sm">
                    {record.resource}.{record.action}
                </Tag>
            ),
        },
        {
            title: "Mô tả",
            dataIndex: "description",
            key: "description",
            render: (description: string) =>
                description || (
                    <span style={{ color: "#999" }}>
                        Được quản lý bởi hệ thống
                    </span>
                ),
        },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <Card>
                <div className="flex items-center justify-between">
                    <div>
                        <h1
                            style={{
                                fontSize: 24,
                                fontWeight: "bold",
                                color: "#111",
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                            }}
                        >
                            <SafetyOutlined style={{ color: "#1677ff" }} />
                            Quản lý Vai trò & Quyền hạn
                        </h1>
                        <p style={{ color: "#666", marginTop: 4 }}>
                            Quản lý phân quyền người dùng trong hệ thống
                        </p>
                    </div>
                    <Button
                        type="primary"
                        icon={<ReloadOutlined />}
                        onClick={() => {
                            fetchUsersWithRoles(
                                pagination.current,
                                pagination.pageSize
                            );
                            fetchRoles();
                        }}
                        loading={loading}
                    >
                        Làm mới
                    </Button>
                </div>
            </Card>

            {/* Main Content */}
            <Card>
                <Tabs defaultActiveKey="users">
                    <TabPane
                        tab={
                            <span>
                                <UserOutlined />
                                Quản lý Người dùng
                            </span>
                        }
                        key="users"
                    >
                        {/* Search and Bulk Actions */}
                        <div className="mb-4 flex justify-between items-center">
                            <Search
                                placeholder="Tìm kiếm theo email hoặc tên..."
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                style={{ width: 300 }}
                                prefix={<SearchOutlined />}
                            />
                            <PermissionWrapper resource="roles" action="update">
                                <Button
                                    type="primary"
                                    icon={<PlusOutlined />}
                                    onClick={() =>
                                        setBulkAssignModalVisible(true)
                                    }
                                    disabled={selectedUsersForBulk.length === 0}
                                >
                                    Gán vai trò hàng loạt (
                                    {selectedUsersForBulk.length})
                                </Button>
                            </PermissionWrapper>
                        </div>

                        {/* Users Table */}
                        <Table
                            columns={userColumns}
                            dataSource={filteredUsers}
                            rowKey="id"
                            loading={loading}
                            rowSelection={{
                                selectedRowKeys: selectedUsersForBulk,
                                onChange: (selectedRowKeys) => {
                                    setSelectedUsersForBulk(
                                        selectedRowKeys as string[]
                                    );
                                },
                                getCheckboxProps: (record) => ({
                                    name: record.email,
                                }),
                            }}
                            pagination={{
                                current: pagination.current,
                                pageSize: pagination.pageSize,
                                total: pagination.total,
                                showSizeChanger: true,
                                showQuickJumper: true,
                                onChange: (page, size) => {
                                    fetchUsersWithRoles(page, size);
                                },
                            }}
                        />
                    </TabPane>

                    <TabPane
                        tab={
                            <span>
                                <SafetyOutlined />
                                Danh sách Vai trò
                            </span>
                        }
                        key="roles"
                    >
                        <div className="mb-4">
                            <PermissionWrapper resource="roles" action="create">
                                <Button
                                    type="primary"
                                    icon={<PlusOutlined />}
                                    onClick={() =>
                                        setCreateRoleModalVisible(true)
                                    }
                                >
                                    Tạo Vai trò mới
                                </Button>
                            </PermissionWrapper>
                        </div>

                        <Table
                            columns={roleColumns}
                            dataSource={roles}
                            rowKey="id"
                            loading={loading}
                            pagination={false}
                        />
                    </TabPane>

                    <TabPane
                        tab={
                            <span>
                                <SafetyOutlined />
                                Danh sách Quyền hạn
                            </span>
                        }
                        key="permissions"
                    >
                        <div className="mb-4">
                            <div className="p-3 bg-blue-50 rounded-md">
                                <p className="text-sm text-blue-700">
                                    💡 <strong>Hướng dẫn:</strong> Đây là danh
                                    sách tất cả quyền hạn có sẵn trong hệ thống.
                                    Sử dụng thông tin này để gán quyền phù hợp
                                    cho các vai trò ở tab "Danh sách Vai trò".
                                </p>
                            </div>
                        </div>

                        <Table
                            columns={readOnlyPermissionColumns}
                            dataSource={permissions}
                            rowKey="id"
                            loading={loading}
                            pagination={false}
                        />
                    </TabPane>
                </Tabs>
            </Card>

            {/* Assign Role Modal */}
            <Modal
                title="Gán vai trò cho người dùng"
                open={assignModalVisible}
                onOk={handleAssignRole}
                onCancel={() => {
                    setAssignModalVisible(false);
                    setSelectedUser(null);
                    setSelectedRole("");
                }}
                confirmLoading={loading}
            >
                {selectedUser && (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Người dùng
                            </label>
                            <div className="mt-1 p-3 bg-gray-50 rounded-md">
                                <div className="font-medium">
                                    {selectedUser.email}
                                </div>
                                <div className="text-sm text-gray-500">
                                    {selectedUser.firstName}{" "}
                                    {selectedUser.lastName}
                                </div>
                                <div className="mt-2">
                                    <Tag
                                        color={
                                            selectedUser.role === "admin"
                                                ? "red"
                                                : "blue"
                                        }
                                    >
                                        Cũ: {selectedUser.role}
                                    </Tag>
                                    {selectedUser.roleDetails && (
                                        <Tag color="green">
                                            Hiện tại:{" "}
                                            {selectedUser.roleDetails.name}
                                        </Tag>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Chọn vai trò
                            </label>
                            <Select
                                value={selectedRole}
                                onChange={setSelectedRole}
                                style={{ width: "100%" }}
                                placeholder="Chọn vai trò để gán"
                            >
                                {roles.map((role) => (
                                    <Option key={role.id} value={role.name}>
                                        {role.name}
                                    </Option>
                                ))}
                            </Select>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Create Role Modal */}
            <Modal
                title="Tạo Vai trò mới"
                open={createRoleModalVisible}
                onOk={handleCreateRole}
                onCancel={() => {
                    setCreateRoleModalVisible(false);
                    setCreateRoleForm({ name: "", description: "" });
                }}
                confirmLoading={loading}
            >
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Tên Vai trò <span className="text-red-500">*</span>
                        </label>
                        <Input
                            placeholder="Nhập tên vai trò (vd: Biên tập viên, Quản lý nội dung)"
                            value={createRoleForm.name}
                            onChange={(e) =>
                                setCreateRoleForm({
                                    ...createRoleForm,
                                    name: e.target.value,
                                })
                            }
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Mô tả
                        </label>
                        <Input.TextArea
                            placeholder="Mô tả về vai trò và trách nhiệm của vai trò này"
                            value={createRoleForm.description}
                            onChange={(e) =>
                                setCreateRoleForm({
                                    ...createRoleForm,
                                    description: e.target.value,
                                })
                            }
                            rows={3}
                        />
                    </div>

                    <div className="p-3 bg-blue-50 rounded-md">
                        <p className="text-sm text-blue-700">
                            💡 <strong>Lưu ý:</strong> Sau khi tạo vai trò, bạn
                            có thể gán quyền hạn cho vai trò này bằng cách click
                            "Quản lý Quyền" ở bảng danh sách.
                        </p>
                    </div>
                </div>
            </Modal>

            {/* Create Permission Modal */}
            <Modal
                title="Tạo Quyền hạn mới"
                open={createPermissionModalVisible}
                onOk={handleCreatePermission}
                onCancel={() => {
                    setCreatePermissionModalVisible(false);
                    setCreatePermissionForm({
                        resource: "",
                        action: "",
                        description: "",
                    });
                }}
                confirmLoading={loading}
            >
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Tài nguyên <span className="text-red-500">*</span>
                        </label>
                        <Input
                            placeholder="Nhập tài nguyên (vd: sản phẩm, người dùng, đơn hàng)"
                            value={createPermissionForm.resource}
                            onChange={(e) =>
                                setCreatePermissionForm({
                                    ...createPermissionForm,
                                    resource: e.target.value,
                                })
                            }
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Hành động <span className="text-red-500">*</span>
                        </label>
                        <Select
                            placeholder="Chọn hành động"
                            value={createPermissionForm.action}
                            onChange={(value) =>
                                setCreatePermissionForm({
                                    ...createPermissionForm,
                                    action: value,
                                })
                            }
                            style={{ width: "100%" }}
                        >
                            <Option value="create">
                                <div>
                                    <span className="font-medium">create</span>
                                    <span className="text-gray-500 ml-2">
                                        - Tạo mới
                                    </span>
                                </div>
                            </Option>
                            <Option value="read">
                                <div>
                                    <span className="font-medium">read</span>
                                    <span className="text-gray-500 ml-2">
                                        - Xem/Đọc
                                    </span>
                                </div>
                            </Option>
                            <Option value="update">
                                <div>
                                    <span className="font-medium">update</span>
                                    <span className="text-gray-500 ml-2">
                                        - Cập nhật/Sửa
                                    </span>
                                </div>
                            </Option>
                            <Option value="delete">
                                <div>
                                    <span className="font-medium">delete</span>
                                    <span className="text-gray-500 ml-2">
                                        - Xóa
                                    </span>
                                </div>
                            </Option>
                            <Option value="assign">
                                <div>
                                    <span className="font-medium">assign</span>
                                    <span className="text-gray-500 ml-2">
                                        - Gán/Phân công
                                    </span>
                                </div>
                            </Option>
                            <Option value="manage">
                                <div>
                                    <span className="font-medium">manage</span>
                                    <span className="text-gray-500 ml-2">
                                        - Quản lý toàn bộ
                                    </span>
                                </div>
                            </Option>
                        </Select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Mô tả
                        </label>
                        <Input.TextArea
                            placeholder="Mô tả về quyền này (vd: Cho phép tạo sản phẩm mới)"
                            value={createPermissionForm.description}
                            onChange={(e) =>
                                setCreatePermissionForm({
                                    ...createPermissionForm,
                                    description: e.target.value,
                                })
                            }
                            rows={3}
                        />
                    </div>

                    <div className="p-3 bg-green-50 rounded-md">
                        <p className="text-sm text-green-700">
                            💡 <strong>Ví dụ:</strong>
                            <br />
                            • products.create → Tạo sản phẩm mới
                            <br />
                            • users.read → Xem danh sách người dùng
                            <br />• orders.manage → Quản lý đơn hàng
                        </p>
                    </div>
                </div>
            </Modal>

            {/* Edit Role Modal */}
            <Modal
                title="Sửa Vai trò"
                open={editRoleModalVisible}
                onOk={handleSaveEditRole}
                onCancel={() => {
                    setEditRoleModalVisible(false);
                    setSelectedRoleForEdit(null);
                    setEditRoleForm({ name: "", description: "" });
                }}
                confirmLoading={loading}
            >
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Tên Vai trò <span className="text-red-500">*</span>
                        </label>
                        <Input
                            placeholder="Nhập tên vai trò (vd: Biên tập viên, Quản lý nội dung)"
                            value={editRoleForm.name}
                            onChange={(e) =>
                                setEditRoleForm({
                                    ...editRoleForm,
                                    name: e.target.value,
                                })
                            }
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Mô tả
                        </label>
                        <Input.TextArea
                            placeholder="Mô tả về vai trò và trách nhiệm của vai trò này"
                            value={editRoleForm.description}
                            onChange={(e) =>
                                setEditRoleForm({
                                    ...editRoleForm,
                                    description: e.target.value,
                                })
                            }
                            rows={3}
                        />
                    </div>

                    <div className="p-3 bg-yellow-50 rounded-md">
                        <p className="text-sm text-yellow-700">
                            ⚠️ <strong>Lưu ý:</strong> Việc sửa đổi tên vai trò
                            sẽ ảnh hưởng đến tất cả người dùng đang sử dụng vai
                            trò này.
                        </p>
                    </div>
                </div>
            </Modal>

            {/* Manage Role Permissions Modal */}
            <Modal
                title={`Quản lý Quyền hạn cho Vai trò: ${selectedRoleForPermissions?.name || ""}`}
                open={managePermissionsModalVisible}
                onOk={handleSaveRolePermissions}
                onCancel={() => {
                    setManagePermissionsModalVisible(false);
                    setSelectedRoleForPermissions(null);
                    setSelectedPermissions([]);
                }}
                confirmLoading={loading}
                width={700}
            >
                {selectedRoleForPermissions && (
                    <div className="space-y-4">
                        <div className="p-3 bg-blue-50 rounded-md">
                            <h4 className="font-medium text-blue-900">
                                Vai trò: {selectedRoleForPermissions.name}
                            </h4>
                            <p className="text-sm text-blue-700">
                                {selectedRoleForPermissions.description}
                            </p>
                        </div>

                        <div>
                            <h4 className="font-medium mb-3">
                                Chọn Quyền hạn cho Vai trò này:
                            </h4>

                            <Checkbox.Group
                                value={selectedPermissions}
                                onChange={setSelectedPermissions}
                                className="w-full"
                            >
                                <div className="grid grid-cols-1 gap-3">
                                    {permissions.map((permission) => (
                                        <div
                                            key={permission.id}
                                            className="p-3 border rounded hover:bg-gray-50"
                                        >
                                            <Checkbox
                                                value={permission.id}
                                                className="w-full"
                                            >
                                                <div className="ml-2">
                                                    <div className="flex items-center gap-2">
                                                        <Tag color="blue">
                                                            {
                                                                permission.resource
                                                            }
                                                        </Tag>
                                                        <Tag color="green">
                                                            {permission.action}
                                                        </Tag>
                                                        <Tag color="purple">
                                                            {
                                                                permission.resource
                                                            }
                                                            .{permission.action}
                                                        </Tag>
                                                    </div>
                                                    {permission.description && (
                                                        <p className="text-sm text-gray-600 mt-1">
                                                            {
                                                                permission.description
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            </Checkbox>
                                        </div>
                                    ))}
                                </div>
                            </Checkbox.Group>
                        </div>

                        {permissions.length === 0 && (
                            <div className="text-center py-8">
                                <p className="text-gray-500">
                                    Chưa có quyền hạn nào trong hệ thống.
                                </p>
                                <p className="text-sm text-gray-400">
                                    Hãy tạo quyền hạn trước ở tab "Quản lý Quyền
                                    hạn".
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </Modal>

            {/* Edit Permission Modal */}
            <Modal
                title="Sửa Quyền hạn"
                open={editPermissionModalVisible}
                onOk={handleSaveEditPermission}
                onCancel={() => {
                    setEditPermissionModalVisible(false);
                    setSelectedPermissionForEdit(null);
                    setEditPermissionForm({
                        resource: "",
                        action: "",
                        description: "",
                    });
                }}
                confirmLoading={loading}
            >
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Tài nguyên <span className="text-red-500">*</span>
                        </label>
                        <Input
                            placeholder="Nhập tài nguyên (vd: sản phẩm, người dùng, đơn hàng)"
                            value={editPermissionForm.resource}
                            onChange={(e) =>
                                setEditPermissionForm({
                                    ...editPermissionForm,
                                    resource: e.target.value,
                                })
                            }
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Hành động <span className="text-red-500">*</span>
                        </label>
                        <Select
                            placeholder="Chọn hành động"
                            value={editPermissionForm.action}
                            onChange={(value) =>
                                setEditPermissionForm({
                                    ...editPermissionForm,
                                    action: value,
                                })
                            }
                            style={{ width: "100%" }}
                        >
                            <Option value="create">
                                <div>
                                    <span className="font-medium">create</span>
                                    <span className="text-gray-500 ml-2">
                                        - Tạo mới
                                    </span>
                                </div>
                            </Option>
                            <Option value="read">
                                <div>
                                    <span className="font-medium">read</span>
                                    <span className="text-gray-500 ml-2">
                                        - Xem/Đọc
                                    </span>
                                </div>
                            </Option>
                            <Option value="update">
                                <div>
                                    <span className="font-medium">update</span>
                                    <span className="text-gray-500 ml-2">
                                        - Cập nhật/Sửa
                                    </span>
                                </div>
                            </Option>
                            <Option value="delete">
                                <div>
                                    <span className="font-medium">delete</span>
                                    <span className="text-gray-500 ml-2">
                                        - Xóa
                                    </span>
                                </div>
                            </Option>
                            <Option value="assign">
                                <div>
                                    <span className="font-medium">assign</span>
                                    <span className="text-gray-500 ml-2">
                                        - Gán/Phân công
                                    </span>
                                </div>
                            </Option>
                            <Option value="manage">
                                <div>
                                    <span className="font-medium">manage</span>
                                    <span className="text-gray-500 ml-2">
                                        - Quản lý toàn bộ
                                    </span>
                                </div>
                            </Option>
                        </Select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Mô tả
                        </label>
                        <Input.TextArea
                            placeholder="Mô tả về quyền này (vd: Cho phép tạo sản phẩm mới)"
                            value={editPermissionForm.description}
                            onChange={(e) =>
                                setEditPermissionForm({
                                    ...editPermissionForm,
                                    description: e.target.value,
                                })
                            }
                            rows={3}
                        />
                    </div>

                    <div className="p-3 bg-yellow-50 rounded-md">
                        <p className="text-sm text-yellow-700">
                            ⚠️ <strong>Lưu ý:</strong> Việc sửa đổi quyền sẽ ảnh
                            hưởng đến tất cả các vai trò đang sử dụng quyền này.
                        </p>
                    </div>
                </div>
            </Modal>

            {/* Bulk Assign Modal */}
            <Modal
                title="Gán vai trò hàng loạt"
                open={bulkAssignModalVisible}
                onOk={handleBulkAssign}
                onCancel={() => {
                    setBulkAssignModalVisible(false);
                    setSelectedUsersForBulk([]);
                    setBulkAssignRole("");
                }}
                confirmLoading={loading}
                width={600}
            >
                <div className="space-y-4">
                    <div className="p-3 bg-blue-50 rounded-md">
                        <h4 className="font-medium text-blue-900">
                            Người dùng được chọn: {selectedUsersForBulk.length}
                        </h4>
                        <div className="mt-2 max-h-32 overflow-y-auto">
                            {selectedUsersForBulk.map((userId) => {
                                const user = users.find((u) => u.id === userId);
                                return user ? (
                                    <div
                                        key={userId}
                                        className="text-sm text-blue-700 mb-1"
                                    >
                                        • {user.email} ({user.firstName}{" "}
                                        {user.lastName})
                                    </div>
                                ) : null;
                            })}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Chọn vai trò muốn gán{" "}
                            <span className="text-red-500">*</span>
                        </label>
                        <Select
                            value={bulkAssignRole}
                            onChange={setBulkAssignRole}
                            style={{ width: "100%" }}
                            placeholder="Chọn vai trò để gán cho tất cả người dùng đã chọn"
                        >
                            {roles.map((role) => (
                                <Option key={role.id} value={role.name}>
                                    {role.name}
                                </Option>
                            ))}
                        </Select>
                    </div>

                    <div className="p-3 bg-yellow-50 rounded-md">
                        <p className="text-sm text-yellow-700">
                            ⚠️ <strong>Chú ý:</strong> Việc gán vai trò hàng
                            loạt sẽ thay thế vai trò hiện tại của tất cả người
                            dùng đã chọn.
                        </p>
                    </div>
                </div>
            </Modal>

            {/* Permission Template Modal */}
            <PermissionTemplateModal
                visible={permissionTemplateModalVisible}
                onCancel={() => setPermissionTemplateModalVisible(false)}
                onCreateBulkPermissions={handleCreateBulkPermissions}
            />
        </div>
    );
};

export default RoleManagementComplete;
