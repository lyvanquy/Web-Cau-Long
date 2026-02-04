import { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "./useAuth";

interface Permission {
    id: string;
    resource: string;
    action: string;
    description?: string;
}

interface Role {
    id: string;
    name: string;
    description: string;
}

interface UserPermissionsData {
    role: Role | null;
    permissions: Permission[];
    isLegacyAdmin: boolean;
}

interface UsePermissionsReturn {
    permissions: Permission[];
    role: Role | null;
    isLegacyAdmin: boolean;
    hasPermission: (resource: string, action?: string) => boolean;
    hasAnyPermission: (requiredPermissions: string[]) => boolean;
    canAccessAdmin: () => boolean;
    isLoading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
    // Lazy loading methods
    checkPermissionLazy: (
        resource: string,
        action?: string
    ) => Promise<boolean>;
    prefetchPermissions: () => Promise<void>;
}

// ✅ Add global cache to avoid multiple API calls
let globalPermissionsCache: UserPermissionsData | null = null;
let globalCacheUserId: string | null = null;

export const usePermissions = (): UsePermissionsReturn => {
    const { user, token } = useAuth();
    const [permissionsData, setPermissionsData] = useState<UserPermissionsData>(
        () => {
            // ✅ Initialize from cache if available and user matches
            if (globalPermissionsCache && globalCacheUserId === user?.id) {
                return globalPermissionsCache;
            }
            return {
                role: null,
                permissions: [],
                isLegacyAdmin: false,
            };
        }
    );
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [hasInitialized, setHasInitialized] = useState(() => {
        // ✅ Mark as initialized if we have cached data
        return (
            globalPermissionsCache !== null && globalCacheUserId === user?.id
        );
    });

    // Fetch user permissions from API (memoized)
    const fetchUserPermissions = useCallback(async () => {
        if (!user?.id || !token) {
            setPermissionsData({
                role: null,
                permissions: [],
                isLegacyAdmin: false,
            });
            setIsLoading(false);
            setHasInitialized(true);
            return;
        }

        try {
            setIsLoading(true);
            setError(null);

            const apiUrl =
                import.meta.env.VITE_API_URL ||
                "https://ecommerce-backend-k-hojkh.sevalla.app/api";
            const baseUrl = apiUrl.replace("/api", "");

            // Add timeout to avoid infinite loading
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

            try {
                const response = await fetch(
                    `${baseUrl}/api/admin/roles/my-permissions`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                        signal: controller.signal,
                    }
                );
                clearTimeout(timeoutId);

                if (response.ok) {
                    const data = await response.json();
                    const newPermissionsData = {
                        role: data.data.role,
                        permissions: data.data.permissions || [],
                        isLegacyAdmin: data.data.isLegacyAdmin || false,
                    };

                    setPermissionsData(newPermissionsData);
                    setHasInitialized(true);

                    // ✅ Update global cache
                    globalPermissionsCache = newPermissionsData;
                    globalCacheUserId = user?.id || null;
                } else {
                    throw new Error("Failed to fetch user permissions");
                }
            } catch (fetchErr) {
                clearTimeout(timeoutId);
                throw fetchErr;
            }
        } catch (err) {
            console.error("❌ Error fetching permissions:", err);
            const errorMessage =
                err instanceof Error ? err.message : "Unknown error";
            console.error(
                "❌ Permission fetch failed, falling back to legacy admin check"
            );
            setError(errorMessage);
            setPermissionsData({
                role: null,
                permissions: [],
                isLegacyAdmin: false,
            });
            setHasInitialized(true);
        } finally {
            setIsLoading(false);
        }
    }, [user?.id, token]);

    // ✅ Load permissions only if not cached and user is logged in
    // Add small delay to ensure auth state is fully ready
    useEffect(() => {
        // Also check localStorage for user id
        const storedUser = (() => {
            try {
                const userStr = localStorage.getItem("user");
                return userStr ? JSON.parse(userStr) : null;
            } catch {
                return null;
            }
        })();

        const userIdToCheck = user?.id || storedUser?.id;

        if (userIdToCheck && !hasInitialized) {
            // Small delay to ensure auth state is stabilized
            const timer = setTimeout(() => {
                fetchUserPermissions();
            }, 100);

            return () => clearTimeout(timer);
        }
    }, [user?.id, hasInitialized, fetchUserPermissions]);

    // Lazy permission prefetch (for when we want to load permissions proactively)
    const prefetchPermissions = useCallback(async () => {
        if (!hasInitialized && !isLoading) {
            await fetchUserPermissions();
        }
    }, [hasInitialized, isLoading, fetchUserPermissions]);

    // Check if user has specific permission (safe approach)
    const hasPermission = useCallback(
        (resource: string, action?: string): boolean => {
            // If permissions not loaded yet, return false (safe default)
            if (!hasInitialized) return false;

            if (isLoading) return false;

            // Legacy admin has full access
            if (permissionsData.isLegacyAdmin) return true;

            // Check for wildcard permission (full access)
            const hasWildcard = permissionsData.permissions.some(
                (p) => p.resource === "*" && p.action === "*"
            );
            if (hasWildcard) return true;

            // Check specific permission
            return permissionsData.permissions.some((permission) => {
                const resourceMatch =
                    permission.resource === resource ||
                    permission.resource === "*";
                const actionMatch =
                    !action ||
                    permission.action === action ||
                    permission.action === "*";
                return resourceMatch && actionMatch;
            });
        },
        [hasInitialized, isLoading, permissionsData]
    );

    // Lazy permission check - loads permissions if needed and returns actual result
    const checkPermissionLazy = useCallback(
        async (resource: string, action?: string): Promise<boolean> => {
            // If not initialized, fetch permissions first
            if (!hasInitialized) {
                await fetchUserPermissions();
            }

            // Now return the real permission check
            return hasPermission(resource, action);
        },
        [hasInitialized, fetchUserPermissions, hasPermission]
    );

    // Check if user has any of the required permissions
    // Format: ["resource:action", "resource2:action2"]
    const hasAnyPermission = (requiredPermissions: string[]): boolean => {
        if (isLoading) return false;

        // Legacy admin has full access
        if (permissionsData.isLegacyAdmin) return true;

        // If no permissions required, return true
        if (requiredPermissions.length === 0) return true;

        return requiredPermissions.some((permission) => {
            const [resource, action] = permission.split(":");
            return hasPermission(resource, action);
        });
    };

    // Check if user can access admin panel
    const canAccessAdmin = (): boolean => {
        // Legacy admin always has access
        if (permissionsData.isLegacyAdmin) {
            return true;
        }

        // ✅ If still loading or not initialized, allow access (AdminRoute will handle loading state)
        if (isLoading || !hasInitialized) {
            return true;
        }

        // ✅ If there's an error fetching permissions, fallback to legacy admin check
        if (error) {
            // Try to check user role from localStorage or Redux state
            try {
                const storedUser = localStorage.getItem("user");
                const parsedUser = storedUser ? JSON.parse(storedUser) : null;
                const isLegacyAdmin =
                    parsedUser?.role === "admin" || user?.role === "admin";
                return isLegacyAdmin;
            } catch {
                return false;
            }
        }

        // Check if user has any admin-related permissions
        const adminPermissions = [
            "dashboard:read", // Basic dashboard access - should be granted to all admin users
            "products:read",
            "orders:read",
            "users:read",
            "categories:read",
            "news:read",
            "contacts:read",
            "roles:read",
            "analytics:read",
        ];

        const hasAdminPerms = hasAnyPermission(adminPermissions);
        return hasAdminPerms;
    };

    return {
        permissions: permissionsData.permissions,
        role: permissionsData.role,
        isLegacyAdmin: permissionsData.isLegacyAdmin,
        hasPermission,
        hasAnyPermission,
        canAccessAdmin,
        isLoading,
        error,
        refetch: fetchUserPermissions,
        // Lazy loading methods
        checkPermissionLazy,
        prefetchPermissions,
    };
};
