// Debug utility to track auth state changes
export const logAuthState = (location: string) => {
    const timestamp = new Date().toISOString();
    const authData = {
        timestamp,
        location,
        localStorage: {
            token: localStorage.getItem("token") ? "exists" : "null",
            user: localStorage.getItem("user") ? "exists" : "null",
            refreshToken: localStorage.getItem("refreshToken")
                ? "exists"
                : "null",
        },
        cookies: document.cookie,
        url: window.location.href,
    };

    // Log to console
    console.log(`🔍 [${timestamp}] Auth Debug at ${location}:`, authData);

    // Store in sessionStorage for persistence across redirects
    const logs = JSON.parse(sessionStorage.getItem("authDebugLogs") || "[]");
    logs.push(authData);
    // Keep only last 10 logs
    if (logs.length > 10) logs.shift();
    sessionStorage.setItem("authDebugLogs", JSON.stringify(logs));

    return authData;
};

// Function to retrieve all debug logs
export const getAuthDebugLogs = () => {
    const logs = JSON.parse(sessionStorage.getItem("authDebugLogs") || "[]");
    console.log("📋 All Auth Debug Logs:", logs);
    return logs;
};

// Clear debug logs
export const clearAuthDebugLogs = () => {
    sessionStorage.removeItem("authDebugLogs");
    console.log("🗑️ Auth debug logs cleared");
};

/**
 * Comprehensive auth debug utilities
 */
export const debugAuthState = () => {
    console.group("🔐 Auth Debug Information");

    try {
        // Check localStorage data
        const token = localStorage.getItem("token");
        const refreshToken = localStorage.getItem("refreshToken");
        const userString = localStorage.getItem("user");
        const user = userString ? JSON.parse(userString) : null;

        console.log("📱 localStorage data:", {
            hasToken: !!token,
            tokenPrefix: token ? token.substring(0, 20) + "..." : null,
            hasRefreshToken: !!refreshToken,
            hasUser: !!user,
            userRole: user?.role,
            userId: user?.id,
            userEmail: user?.email,
        });

        // Check Redux state (if available)
        const storeState =
            (window as any).__REDUX_DEVTOOLS_EXTENSION__?.getState?.() || {};
        const authState = storeState.auth;

        if (authState) {
            console.log("📦 Redux auth state:", {
                isAuthenticated: authState.isAuthenticated,
                hasUser: !!authState.user,
                hasToken: !!authState.token,
                userRole: authState.user?.role,
                justLoggedIn: authState.justLoggedIn,
            });
        }

        // Check if data is consistent
        const isConsistent =
            !!token === !!authState?.token &&
            !!user === !!authState?.user &&
            user?.id === authState?.user?.id;

        console.log("✅ Data consistency:", { isConsistent });

        if (!isConsistent) {
            console.warn("⚠️ localStorage and Redux state are inconsistent!");
        }
    } catch (error) {
        console.error("❌ Error reading auth debug data:", error);
    }

    console.groupEnd();
};

export const debugPermissions = async () => {
    console.group("🔑 Permissions Debug Information");

    try {
        const token = localStorage.getItem("token");

        if (!token) {
            console.warn("❌ No token found");
            console.groupEnd();
            return;
        }

        const apiUrl =
            import.meta.env.VITE_API_URL ||
            "https://ecommerce-backend-k-hojkh.sevalla.app/api";
        const baseUrl = apiUrl.replace("/api", "");

        console.log(
            "🌐 Making API call to:",
            `${baseUrl}/api/admin/roles/my-permissions`
        );

        const response = await fetch(
            `${baseUrl}/api/admin/roles/my-permissions`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        );

        console.log("📡 API Response:", {
            status: response.status,
            statusText: response.statusText,
            ok: response.ok,
        });

        if (response.ok) {
            const data = await response.json();
            console.log("✅ Permissions data:", data);
        } else {
            const errorText = await response.text();
            console.error("❌ API Error:", errorText);
        }
    } catch (error) {
        console.error("❌ Error fetching permissions:", error);
    }

    console.groupEnd();
};

export const clearAuthData = () => {
    console.log("🧹 Clearing all auth data...");
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    localStorage.removeItem("cartItems");
    console.log("✅ Auth data cleared");
};

// Make debug functions available globally in development
if (import.meta.env.DEV) {
    (window as any).debugAuth = debugAuthState;
    (window as any).debugPermissions = debugPermissions;
    (window as any).clearAuthData = clearAuthData;

    console.log("🔧 Debug functions available:");
    console.log("  - debugAuth() - Show auth state info");
    console.log("  - debugPermissions() - Test permissions API");
    console.log("  - clearAuthData() - Clear all auth data");
}
