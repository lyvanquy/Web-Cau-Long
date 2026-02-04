import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import AdminLayout from '@/components/admin/AdminLayout';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import PublicOnlyRoute from '@/components/auth/PublicOnlyRoute';
import AdminRoute from './AdminRoute';
import ProtectedAdminRoute from './ProtectedAdminRoute';

// Lazy-loaded pages
const HomePage = lazy(() => import('@/pages/HomePage'));
const ShopPage = lazy(() => import('@/pages/ShopPage'));
const ProductDetailPage = lazy(() => import('@/pages/ProductDetailPage'));
const CartPage = lazy(() => import('@/pages/CartPage'));
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage'));
const LoginPage = lazy(() => import('@/pages/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/RegisterPage'));
const DualAuthPage = lazy(() => import('@/pages/DualAuthPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/pages/ResetPasswordPage'));
const VerifyEmailPage = lazy(() => import('@/pages/VerifyEmailPage'));
const ProfilePage = lazy(() => import('@/pages/ProfilePage'));
const OrdersPage = lazy(() => import('@/pages/OrdersPage'));
// Wishlist feature removed
const CategoriesPage = lazy(() => import('@/pages/CategoriesPage'));
const CategoryPage = lazy(() => import('@/pages/CategoryPage'));
const DealsPage = lazy(() => import('@/pages/DealsPage'));
const NewArrivalsPage = lazy(() => import('@/pages/NewArrivalsPage'));
const BestSellersPage = lazy(() => import('@/pages/BestSellersPage'));
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const NewsDetailPage = lazy(() => import('@/pages/NewsDetailPage'));
const NewsListPage = lazy(() => import('@/pages/NewsListPage'));
const FAQsPage = lazy(() => import('@/pages/FAQsPage'));
const ShippingReturnsPage = lazy(() => import('@/pages/ShippingReturnsPage'));
const TrackOrderPage = lazy(() => import('@/pages/TrackOrderPage'));
const PrivacyPolicyPage = lazy(() => import('@/pages/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('@/pages/TermsPage'));

// Admin pages
const AdminDashboardPage = lazy(() => import('@/pages/admin/DashboardPage'));
const AdminAnalyticsPage = lazy(() => import('@/pages/admin/AnalyticsPage')); // ✅ THÊM ANALYTICS IMPORT
const CustomerAnalyticsPage = lazy(() => import('@/pages/admin/CustomerAnalyticsPage')); // ✅ THÊM CUSTOMER ANALYTICS
const AdminProductsPage = lazy(() => import('@/pages/admin/ProductsPage'));
const CreateProductPage = lazy(() => import('@/pages/admin/CreateProductPage'));
const EditProductPage = lazy(() => import('@/pages/admin/EditProductPage'));
const AdminOrdersPage = lazy(() => import('@/pages/admin/OrdersPage'));
const AdminUsersPage = lazy(() => import('@/pages/admin/UsersPage'));
const AdminCategoriesPage = lazy(() => import('@/pages/admin/CategoriesPage'));
const AdminNewsPage = lazy(() => import('@/pages/admin/NewsPage'));
const CreateNewsPage = lazy(() => import('@/pages/admin/CreateNewsPage'));
const EditNewsPage = lazy(() => import('@/pages/admin/EditNewsPage'));
const AdminWarrantyPackagesPage = lazy(
  () => import('@/pages/admin/WarrantyPackagesPage')
);
const AdminContactsPage = lazy(
  () => import('@/pages/admin/ContactsPage')
);
const AdminRoleManagementPage = lazy(() => import('@/pages/admin/RoleManagementComplete'));
const SimpleNamingTestPage = lazy(
  () => import('@/pages/admin/SimpleNamingTestPage')
);
const AdminVouchersPage = lazy(() => import('@/pages/admin/VouchersPage'));

// Error pages
const UnauthorizedPage = lazy(() => import('@/pages/UnauthorizedPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<LoadingSpinner fullScreen />}>
      <Routes>
        {/* Auth Routes - Full Screen (No Layout) */}
        <Route
          path="auth"
          element={
            <PublicOnlyRoute>
              <DualAuthPage />
            </PublicOnlyRoute>
          }
        />
        {/* Legacy routes - redirect to new dual auth page */}
        <Route
          path="login"
          element={
            <PublicOnlyRoute>
              <DualAuthPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="register"
          element={
            <PublicOnlyRoute>
              <DualAuthPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="forgot-password"
          element={
            <PublicOnlyRoute>
              <ForgotPasswordPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="reset-password/:token"
          element={
            <PublicOnlyRoute>
              <ResetPasswordPage />
            </PublicOnlyRoute>
          }
        />
        <Route path="verify-email/:token" element={<VerifyEmailPage />} />

        {/* Main Layout Routes */}
        <Route path="/" element={<MainLayout />}>
          {/* Public routes */}
          <Route index element={<HomePage />} />
          <Route path="shop" element={<ShopPage />} />
          <Route path="products/:slug" element={<ProductDetailPage />} />
          <Route path="cart" element={<CartPage />} />

          {/* Category pages */}
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="categories/:slug" element={<CategoryPage />} />

          {/* Shop sections */}
          <Route path="deals" element={<DealsPage />} />
          <Route path="new-arrivals" element={<NewArrivalsPage />} />
          <Route path="best-sellers" element={<BestSellersPage />} />

          {/* News */}
          <Route path="news" element={<NewsListPage />} />
          <Route path="news/:slug" element={<NewsDetailPage />} />

          {/* Static pages */}
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="faqs" element={<FAQsPage />} />
          <Route path="shipping-returns" element={<ShippingReturnsPage />} />
          <Route path="track-order" element={<TrackOrderPage />} />
          <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="terms" element={<TermsPage />} />

          {/* Protected routes (require authentication) */}
          <Route
            path="checkout"
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="checkout/payment"
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="orders"
            element={
              <ProtectedRoute>
                <OrdersPage />
              </ProtectedRoute>
            }
          />
          {/* Wishlist route removed */}

          {/* Error pages */}
          <Route path="unauthorized" element={<UnauthorizedPage />} />

          {/* 404 route */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Admin routes */}
        <Route
          path="admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />

          {/* Analytics */}
          <Route path="analytics" element={
            <ProtectedAdminRoute resource="analytics" action="read">
              <AdminAnalyticsPage />
            </ProtectedAdminRoute>
          } />

          {/* Phân Tích Khách Hàng - Nâng Cao */}
          <Route path="analytics/customers" element={
            <ProtectedAdminRoute resource="analytics" action="advanced">
              <CustomerAnalyticsPage />
            </ProtectedAdminRoute>
          } />

          {/* Product management */}
          <Route path="products" element={
            <ProtectedAdminRoute resource="products" action="read">
              <AdminProductsPage />
            </ProtectedAdminRoute>
          } />
          <Route path="products/create" element={
            <ProtectedAdminRoute resource="products" action="create">
              <CreateProductPage />
            </ProtectedAdminRoute>
          } />
          <Route path="products/edit/:id" element={
            <ProtectedAdminRoute resource="products" action="update">
              <EditProductPage />
            </ProtectedAdminRoute>
          } />

          {/* Other admin sections */}
          <Route path="categories" element={
            <ProtectedAdminRoute resource="categories" action="read">
              <AdminCategoriesPage />
            </ProtectedAdminRoute>
          } />
          <Route path="orders" element={
            <ProtectedAdminRoute resource="orders" action="read">
              <AdminOrdersPage />
            </ProtectedAdminRoute>
          } />
          <Route path="users" element={
            <ProtectedAdminRoute resource="users" action="read">
              <AdminUsersPage />
            </ProtectedAdminRoute>
          } />
          <Route path="news" element={
            <ProtectedAdminRoute resource="news" action="read">
              <AdminNewsPage />
            </ProtectedAdminRoute>
          } />
          <Route path="news/create" element={
            <ProtectedAdminRoute resource="news" action="create">
              <CreateNewsPage />
            </ProtectedAdminRoute>
          } />
          <Route path="news/edit/:id" element={
            <ProtectedAdminRoute resource="news" action="update">
              <EditNewsPage />
            </ProtectedAdminRoute>
          } />
          <Route
            path="warranty-packages"
            element={
              <ProtectedAdminRoute resource="warranty" action="read">
                <AdminWarrantyPackagesPage />
              </ProtectedAdminRoute>
            }
          />
          <Route path="contacts" element={
            <ProtectedAdminRoute resource="contacts" action="read">
              <AdminContactsPage />
            </ProtectedAdminRoute>
          } />
          <Route path="roles" element={
            <ProtectedAdminRoute resource="roles" action="read">
              <AdminRoleManagementPage />
            </ProtectedAdminRoute>
          } />
          <Route path="vouchers" element={
            <ProtectedAdminRoute resource="vouchers" action="read">
              <AdminVouchersPage />
            </ProtectedAdminRoute>
          } />

          {/* Test Pages */}
          <Route path="test-simple-naming" element={<SimpleNamingTestPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
