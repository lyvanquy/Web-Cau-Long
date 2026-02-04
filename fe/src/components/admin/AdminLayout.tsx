import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { setTheme } from '@/features/ui/uiSlice';
import { ConfigProvider, theme as antdTheme, Button, Drawer, Spin } from 'antd';
import { MenuOutlined } from '@ant-design/icons';
import { getRequiredPermissions } from '@/config/menuPermissions';

const AdminLayout: React.FC = () => {
  const location = useLocation();
  // const { t } = useTranslation(); // Unused
  const { user, getUserFullName } = useAuth();
  const { hasAnyPermission, isLoading: permissionsLoading } = usePermissions();
  const dispatch = useDispatch();
  const theme = useSelector((state: RootState) => state.ui.theme);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // const [windowWidth, setWindowWidth] = useState(window.innerWidth); // Unused
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);

  // Handle window resize for responsive design
  useEffect(() => {
    const handleResize = () => {
      // setWindowWidth(window.innerWidth); // Unused
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleTheme = () => {
    dispatch(setTheme(theme === 'light' ? 'dark' : 'light'));
  };

  const toggleMenu = (menuKey: string) => {
    setExpandedMenus(prev => 
      prev.includes(menuKey) 
        ? prev.filter(key => key !== menuKey)
        : [...prev, menuKey]
    );
  };

  const renderMenuItem = (item: any, index: number, colors: any[], isMobile: boolean = false) => {
    const colorScheme = colors[index % colors.length];
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedMenus.includes(item.key);
    const hasPath = item.path && !hasChildren;

    // Check if any child is active
    const isChildActive = hasChildren && item.children.some((child: any) =>
      location.pathname === child.path
    );
    const isActive = hasPath ? location.pathname === item.path : isChildActive;

    const MenuItem = hasPath ? Link : 'div';
    const menuProps = hasPath ? { to: item.path } : { to: undefined };

    return (
      <li key={item.key} style={{ animationDelay: `${index * 100}ms` }} className="animate-fadeIn">
        <MenuItem
          {...menuProps}
          className={`group flex items-center justify-between px-5 py-4 rounded-2xl transition-all duration-300 transform hover:scale-105 hover:shadow-xl cursor-pointer ${
            isActive
              ? `${colorScheme.activeBg} text-neutral-800 dark:text-neutral-100 font-bold shadow-lg border-l-4 border-gradient-to-b ${colorScheme.from} ${colorScheme.to}`
              : `${colorScheme.bg} text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white font-medium hover:shadow-lg`
          }`}
          onClick={() => {
            if (hasChildren) {
              toggleMenu(item.key);
            } else if (isMobile) {
              setMobileMenuOpen(false);
            }
          }}
        >
          <div className="flex items-center space-x-4">
            <div className={`p-2 bg-gradient-to-br ${colorScheme.from} ${colorScheme.to} rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300 ${isActive ? 'animate-pulse' : ''}`}>
              <span className="text-white">
                {item.icon}
              </span>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">{item.label}</span>
                {isActive && !hasChildren && (
                  <div className="w-2 h-2 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full animate-pulse"></div>
                )}
              </div>
            </div>
          </div>
          
          {hasChildren && (
            <div className={`transform transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          )}
          
          <div className={`w-1 h-8 bg-gradient-to-b ${colorScheme.from} ${colorScheme.to} rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
        </MenuItem>
        
        {/* Submenu */}
        {hasChildren && (
          <div className={`overflow-hidden transition-all duration-300 ${
            isExpanded ? 'max-h-96 mt-2' : 'max-h-0'
          }`}>
            <div className="ml-8 space-y-2">
              {item.children.map((child: any) => {
                const childIsActive = location.pathname === child.path;
                
                return (
                  <Link
                    key={child.key}
                    to={child.path}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                      childIsActive
                        ? 'bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 text-blue-700 dark:text-blue-300 font-semibold shadow-sm'
                        : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-white/50 dark:hover:bg-neutral-700/50'
                    }`}
                    onClick={() => isMobile && setMobileMenuOpen(false)}
                  >
                    <span className="text-lg">{child.icon}</span>
                    <span className="text-sm">{child.label}</span>
                    {childIsActive && (
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse ml-auto"></div>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </li>
    );
  };

  const adminNavItems = [
    {
      key: 'dashboard',
      path: '/admin/dashboard',
      label: 'Trang chủ',
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      ),
    },
    {
      key: 'analytics',
      label: 'Thống kê',
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      ),
      children: [
        {
          key: 'analytics-overview',
          path: '/admin/analytics',
          label: 'Tổng quan',
          icon: '📊'
        },
        {
          key: 'analytics-customers',
          path: '/admin/analytics/customers',
          label: 'Phân Tích Khách Hàng',
          icon: '👑',
          requiredPermission: { resource: 'analytics', action: 'advanced' }
        }
      ]
    },
    {
      key: 'products',
      path: '/admin/products',
      label: 'Sản phẩm',
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
          />
        </svg>
      ),
    },
    {
      key: 'categories',
      path: '/admin/categories',
      label: 'Danh mục',
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
          />
        </svg>
      ),
    },
    {
      key: 'orders',
      path: '/admin/orders',
      label: 'Đơn hàng',
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      ),
    },
    {
      key: 'users',
      path: '/admin/users',
      label: 'Người dùng',
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
          />
        </svg>
      ),
    },
    {
      key: 'news',
      path: '/admin/news',
      label: 'Tin tức',
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
          />
        </svg>
      ),
    },
    {
      key: 'warranty-packages',
      path: '/admin/warranty-packages',
      label: 'Gói bảo hành',
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
          />
        </svg>
      ),
    },
    {
      key: 'vouchers',
      path: '/admin/vouchers',
      label: 'Vouchers',
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"
          />
        </svg>
      ),
    },
    {
      key: 'contacts',
      path: '/admin/contacts',
      label: 'Liên hệ',
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2M4 13h2m13-5v2a1 1 0 01-1 1h-1m-4 0H9m0 0v6m4-6v6m1-10V4a1 1 0 00-1-1h-2a1 1 0 00-1 1v1M9 7h6"
          />
        </svg>
      ),
    },
    {
      key: 'roles',
      path: '/admin/roles',
      label: 'Quản lý Vai trò',
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          />
        </svg>
      ),
    },
  ];

  // Filter menu items based on user permissions
  const filteredAdminNavItems = useMemo(() => {
    if (permissionsLoading) return []; // Show empty menu while loading
    
    return adminNavItems.filter(item => {
      // Special case: Only legacy admin (admin@example.com) can see roles management
      if (item.key === 'roles') {
        return user?.role === 'admin';
      }
      
      const requiredPermissions = getRequiredPermissions(item.key);
      
      // Check main menu item permissions
      const hasMainPermission = requiredPermissions.length === 0 || hasAnyPermission(requiredPermissions);
      
      if (!hasMainPermission) return false;
      
      // If item has children, filter them based on permissions
      if (item.children && item.children.length > 0) {
        const filteredChildren = item.children.filter((child: any) => {
          if (!child.requiredPermission) return true; // No permission required
          
          const { resource, action } = child.requiredPermission;
          return hasAnyPermission([`${resource}:${action}`]);
        });
        
        // Update item with filtered children
        item.children = filteredChildren;
        
        // Show parent menu even if no children are accessible (user can still see basic analytics)
        return true;
      }
      
      return true;
    });
  }, [permissionsLoading, hasAnyPermission, user?.role]);

  return (
    <ConfigProvider
      theme={{
        algorithm:
          theme === 'dark'
            ? antdTheme.darkAlgorithm
            : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: '#1890ff',
          borderRadius: 6,
        },
      }}
    >
      {/* Admin Header - Fixed */}
      <header className="admin-header-fixed bg-gradient-to-r from-white via-green-50 to-emerald-50 dark:from-neutral-800 dark:via-green-900/20 dark:to-emerald-900/20 shadow-xl border-b-2 border-gradient-to-r from-green-200 to-emerald-200 dark:border-green-800/50"
      >
          <div className="px-4 md:px-6 py-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {/* Mobile menu button */}
                <Button
                  type="text"
                  icon={<MenuOutlined />}
                  className="md:hidden text-neutral-700 dark:text-neutral-300 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-xl transition-all duration-300 hover:scale-110"
                  onClick={() => setMobileMenuOpen(true)}
                />

                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-lg animate-pulse">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h1 className="text-xl md:text-3xl font-black bg-gradient-to-r from-green-600 via-emerald-600 to-green-800 bg-clip-text text-transparent">
                    Admin Panel
                  </h1>
                </div>
                <div className="hidden md:flex items-center space-x-2 text-sm">
                  <Link
                    to="/"
                    className="px-3 py-2 text-green-600 dark:text-green-400 hover:text-white hover:bg-green-600 dark:hover:bg-green-500 font-medium rounded-xl border border-green-200 dark:border-green-600 transition-all duration-300 hover:shadow-lg hover:scale-105"
                  >
                    🏪 Back to Store
                  </Link>
                </div>
              </div>
              <div className="flex items-center space-x-3 md:space-x-4">
                {/* Theme toggle button */}
                <Button
                  type="text"
                  onClick={toggleTheme}
                  className="flex items-center justify-center p-3 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-gray-700 dark:to-gray-800 hover:from-green-200 hover:to-emerald-200 dark:hover:from-gray-600 dark:hover:to-gray-700 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 border-0"
                >
                  {theme === 'light' ? (
                    <div className="flex items-center space-x-2">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 text-green-700"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                      </svg>
                      <span className="hidden sm:inline text-xs font-bold text-green-700">🌙</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 text-yellow-500"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="hidden sm:inline text-xs font-bold text-yellow-500">☀️</span>
                    </div>
                  )}
                </Button>

                <div className="text-sm bg-white dark:bg-neutral-800 px-4 py-2 rounded-2xl shadow-lg border border-neutral-200 dark:border-neutral-700">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="hidden sm:inline-block text-neutral-600 dark:text-neutral-400">👋 Welcome, </span>
                    <span className="font-bold text-neutral-900 dark:text-white">
                      {getUserFullName()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Desktop Sidebar - Fixed */}
        <aside 
          className="admin-sidebar-fixed hidden md:block bg-gradient-to-b from-white via-green-50/30 to-emerald-50/30 dark:from-neutral-800 dark:via-green-900/10 dark:to-emerald-900/10 shadow-2xl border-r-2 border-gradient-to-b from-green-200 to-emerald-200 dark:border-green-800/50"
        >
          <div className="p-6">
            {/* Navigation Menu */}
            <nav>
              {permissionsLoading ? (
                <div className="flex justify-center items-center py-8">
                  <Spin size="small" />
                  <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">Đang tải menu...</span>
                </div>
              ) : filteredAdminNavItems.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Không có quyền truy cập</p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {(() => {
                    const colors = [
                      { from: 'from-green-400', to: 'to-emerald-500', bg: 'bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20', activeBg: 'bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-800/40 dark:to-emerald-800/40' },
                      { from: 'from-emerald-400', to: 'to-teal-500', bg: 'bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20', activeBg: 'bg-gradient-to-r from-emerald-100 to-teal-100 dark:from-emerald-800/40 dark:to-teal-800/40' },
                      { from: 'from-teal-400', to: 'to-cyan-500', bg: 'bg-gradient-to-r from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20', activeBg: 'bg-gradient-to-r from-teal-100 to-cyan-100 dark:from-teal-800/40 dark:to-cyan-800/40' },
                      { from: 'from-cyan-400', to: 'to-sky-500', bg: 'bg-gradient-to-r from-cyan-50 to-sky-50 dark:from-cyan-900/20 dark:to-sky-900/20', activeBg: 'bg-gradient-to-r from-cyan-100 to-sky-100 dark:from-cyan-800/40 dark:to-sky-800/40' },
                      { from: 'from-sky-400', to: 'to-blue-500', bg: 'bg-gradient-to-r from-sky-50 to-blue-50 dark:from-sky-900/20 dark:to-blue-900/20', activeBg: 'bg-gradient-to-r from-sky-100 to-blue-100 dark:from-sky-800/40 dark:to-blue-800/40' },
                      { from: 'from-blue-400', to: 'to-indigo-500', bg: 'bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20', activeBg: 'bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-800/40 dark:to-indigo-800/40' },
                      { from: 'from-indigo-400', to: 'to-violet-500', bg: 'bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-900/20 dark:to-violet-900/20', activeBg: 'bg-gradient-to-r from-indigo-100 to-violet-100 dark:from-indigo-800/40 dark:to-violet-800/40' },
                      { from: 'from-violet-400', to: 'to-purple-500', bg: 'bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20', activeBg: 'bg-gradient-to-r from-violet-100 to-purple-100 dark:from-violet-800/40 dark:to-purple-800/40' }
                    ];
                    return filteredAdminNavItems.map((item, index) => 
                      renderMenuItem(item, index, colors, false)
                    );
                  })()}
                </ul>
              )}
            </nav>
          </div>
        </aside>

        {/* Main Content Area */}
        <main 
          className="admin-main-content bg-neutral-50 dark:bg-neutral-900"
        >
          <div className="p-4 md:p-6">
            <Outlet />
          </div>
        </main>

        {/* Mobile Sidebar Drawer */}
        <Drawer
          title={
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </div>
              <span className="font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                Admin Menu
              </span>
            </div>
          }
          placement="left"
          onClose={() => setMobileMenuOpen(false)}
          open={mobileMenuOpen}
          width={320}
          bodyStyle={{ padding: 0, background: theme === 'dark' ? '#1f2937' : '#f8fafc' }}
          headerStyle={{
            borderBottom: `2px solid ${theme === 'dark' ? '#374151' : '#e2e8f0'}`,
            background: theme === 'dark' ? 'linear-gradient(135deg, #1f2937 0%, #111827 100%)' : 'linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)',
            color: theme === 'dark' ? '#fff' : '#000',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          }}
        >
          <div className="p-4 flex flex-col h-full">
            <nav className="flex-1">
              {permissionsLoading ? (
                <div className="flex justify-center items-center py-8">
                  <Spin size="small" />
                  <span className="ml-2 text-sm text-gray-500">Đang tải menu...</span>
                </div>
              ) : filteredAdminNavItems.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500">Không có quyền truy cập</p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {(() => {
                    const colors = [
                      { from: 'from-green-400', to: 'to-emerald-500', bg: 'bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20', activeBg: 'bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-800/40 dark:to-emerald-800/40' },
                      { from: 'from-emerald-400', to: 'to-teal-500', bg: 'bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20', activeBg: 'bg-gradient-to-r from-emerald-100 to-teal-100 dark:from-emerald-800/40 dark:to-teal-800/40' },
                      { from: 'from-teal-400', to: 'to-cyan-500', bg: 'bg-gradient-to-r from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20', activeBg: 'bg-gradient-to-r from-teal-100 to-cyan-100 dark:from-teal-800/40 dark:to-cyan-800/40' },
                      { from: 'from-cyan-400', to: 'to-sky-500', bg: 'bg-gradient-to-r from-cyan-50 to-sky-50 dark:from-cyan-900/20 dark:to-sky-900/20', activeBg: 'bg-gradient-to-r from-cyan-100 to-sky-100 dark:from-cyan-800/40 dark:to-sky-800/40' },
                      { from: 'from-sky-400', to: 'to-blue-500', bg: 'bg-gradient-to-r from-sky-50 to-blue-50 dark:from-sky-900/20 dark:to-blue-900/20', activeBg: 'bg-gradient-to-r from-sky-100 to-blue-100 dark:from-sky-800/40 dark:to-blue-800/40' },
                      { from: 'from-blue-400', to: 'to-indigo-500', bg: 'bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20', activeBg: 'bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-800/40 dark:to-indigo-800/40' },
                      { from: 'from-indigo-400', to: 'to-violet-500', bg: 'bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-900/20 dark:to-violet-900/20', activeBg: 'bg-gradient-to-r from-indigo-100 to-violet-100 dark:from-indigo-800/40 dark:to-violet-800/40' },
                      { from: 'from-violet-400', to: 'to-purple-500', bg: 'bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20', activeBg: 'bg-gradient-to-r from-violet-100 to-purple-100 dark:from-violet-800/40 dark:to-purple-800/40' }
                    ];
                    return filteredAdminNavItems.map((item, index) => 
                      renderMenuItem(item, index, colors, true)
                    );
                  })()}
                </ul>
              )}
            </nav>
          </div>
        </Drawer>
    </ConfigProvider>
  );
};

export default AdminLayout;
