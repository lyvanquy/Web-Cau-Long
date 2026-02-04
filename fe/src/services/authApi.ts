import { api } from './api';
import { User } from '@/types/user.types';
import {
  AuthResponse,
  LoginCredentials,
  RegisterData,
} from '@/types/auth.types';
import { authenticateUser, getUserByEmail } from '@/data/mockUsers';

export interface FacebookLoginRequest {
  accessToken: string;
}

export interface GoogleLoginRequest {
  idToken?: string;
  accessToken?: string;
}

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, LoginCredentials>({
      query: ({ email, password }) => ({
        url: '/auth/login',
        method: 'POST',
        body: { email, password },
      }),
      transformResponse: (response: any) => {
        // Xử lý response từ API theo format thật từ backend
        if (response?.status === 'success') {
          return {
            user: response.user,
            token: response.token,
            refreshToken: response.refreshToken,
          };
        }

        // Fallback nếu format khác
        return response;
      },
      transformErrorResponse: (response: any) => {
        // Xử lý error response
        if (response?.data?.message) {
          return response.data.message;
        }

        return response?.data || 'Login failed';
      },
    }),

    verifyEmail: builder.mutation<{ message: string }, string>({
      queryFn: async (token, { signal }) => {
        try {
          const baseUrl =
            import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
          const url = `${baseUrl}/auth/verify-email/${token}`;

          const response = await fetch(url, {
            method: 'GET',
            signal,
            headers: {
              Accept: 'application/json',
              'Content-Type': 'application/json',
            },
          });

          const data = await response.json();

          if (!response.ok) {
            // Nếu lỗi là token đã được sử dụng, có thể coi như đã verify thành công
            if (
              response.status === 400 &&
              (data?.message?.includes('đã được xác thực') ||
                data?.message?.includes('already verified') ||
                data?.message?.includes('đã được sử dụng'))
            ) {
              return {
                data: {
                  message: 'Email đã được xác thực thành công trước đó',
                },
              };
            }

            return {
              error: {
                status: response.status,
                data: data?.message || data || 'Verification failed',
              },
            };
          }

          // Kiểm tra nếu response có status: 'success'
          if (data?.status === 'success') {
            return {
              data: {
                message: data.message || 'Email verified successfully',
              },
            };
          }
          return {
            data: {
              message: data?.message || 'Email verified successfully',
            },
          };
        } catch (error) {
          return {
            error: {
              status: 'FETCH_ERROR',
              data: error instanceof Error ? error.message : 'Network error',
            },
          };
        }
      },
    }),

    facebookLogin: builder.mutation<AuthResponse, FacebookLoginRequest>({
      query: ({ accessToken }) => ({
        url: '/auth/facebook',
        method: 'POST',
        body: { accessToken },
      }),
      transformResponse: (response: any) => {

        // Xử lý response từ API theo format thật từ backend
        if (response?.status === 'success') {
          return {
            user: response.user,
            token: response.token,
            refreshToken: response.refreshToken,
          };
        }

        // Fallback nếu format khác
        return response;
      },
      transformErrorResponse: (response: any) => {

        // Xử lý error response
        if (response?.data?.message) {
          return response.data.message;
        }

        return response?.data || 'Facebook login failed';
      },
    }),

    googleLogin: builder.mutation<AuthResponse, GoogleLoginRequest>({
      query: ({ idToken, accessToken }) => ({
        url: '/auth/google',
        method: 'POST',
        body: { idToken, accessToken },
      }),
      transformResponse: (response: any) => {

        // Xử lý response từ API theo format thật từ backend
        if (response?.status === 'success') {
          return {
            user: response.user,
            token: response.token,
            refreshToken: response.refreshToken,
          };
        }

        // Fallback nếu format khác
        return response;
      },
      transformErrorResponse: (response: any) => {

        // Xử lý error response
        if (response?.data?.message) {
          return response.data.message;
        }

        return response?.data || 'Google login failed';
      },
    }),

    register: builder.mutation<AuthResponse, RegisterData>({
      query: (userData) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
      transformResponse: (response: any) => {

        // Xử lý response từ API theo format thật từ backend
        if (response?.status === 'success') {
          return {
            message: response.message, // ✅ Thêm message để giao diện hiển thị
            user: response.user,
            token: response.token,
            refreshToken: response.refreshToken,
          };
        }

        // Fallback nếu format khác
        return response;
      },
      transformErrorResponse: (response: any) => {

        // Xử lý error response
        if (response?.data?.message) {
          return response.data.message;
        }

        return response?.data || 'Registration failed';
      },
    }),

    refreshToken: builder.mutation<
      { token: string; refreshToken: string },
      void
    >({
      query: () => ({
        url: '/auth/refresh',
        method: 'POST',
        body: { refreshToken: localStorage.getItem('refreshToken') },
      }),
      transformResponse: (response: any) => {

        if (response?.status === 'success') {
          return {
            token: response.token,
            refreshToken: response.refreshToken,
          };
        }

        return response;
      },
      transformErrorResponse: (response: any) => {

        // Clear tokens nếu refresh token expired
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');

        return response?.data || 'Token refresh failed';
      },
    }),

    logout: builder.mutation<void, void>({
      queryFn: () => {
        try {
          // Clear localStorage
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');

          return { data: undefined };
        } catch (error) {
          return { error: { status: 500, data: 'Logout failed' } };
        }
      },
    }),

    forgotPassword: builder.mutation<{ message: string }, { email: string }>({
      query: ({ email }) => ({
        url: '/auth/forgot-password',
        method: 'POST',
        body: { email },
      }),
      transformResponse: (response: any) => {

        // Xử lý response từ API theo format thật từ backend
        if (response?.status === 'success') {
          return {
            message: response.message || 'Đã gửi email đặt lại mật khẩu. Vui lòng kiểm tra email của bạn.',
          };
        }

        // Fallback nếu format khác
        return response;
      },
      transformErrorResponse: (response: any) => {

        // Xử lý error response
        if (response?.data?.message) {
          return response.data.message;
        }

        return response?.data || 'Gửi email đặt lại mật khẩu thất bại';
      },
    }),

    resetPassword: builder.mutation<{ message: string }, { token: string; password: string; confirmPassword: string }>({
      query: ({ token, password, confirmPassword }) => ({
        url: '/auth/reset-password',
        method: 'POST',
        body: { token, password, confirmPassword },
      }),
      transformResponse: (response: any) => {

        // Xử lý response từ API theo format thật từ backend
        if (response?.status === 'success') {
          return {
            message: response.message || 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập ngay bây giờ.',
          };
        }

        // Fallback nếu format khác
        return response;
      },
      transformErrorResponse: (response: any) => {

        // Xử lý error response
        if (response?.data?.message) {
          return response.data.message;
        }

        return response?.data || 'Đặt lại mật khẩu thất bại';
      },
    }),

    getCurrentUser: builder.query<User, void>({
      query: () => ({
        url: '/auth/me',
        method: 'GET',
      }),
      transformResponse: (response: any) => {
    
        // Xử lý response từ API theo format thật từ backend
        if (response?.status === 'success') {
              return response.data; // API trả về user trong response.data
        }

        // Fallback nếu format khác
        return response;
      },
      transformErrorResponse: (response: any) => {
        // Let the global interceptor handle 401 errors
        return response?.data || 'Failed to fetch user';
      },
      providesTags: ['CurrentUser'],
    }),
  }),
});

export const {
  useLoginMutation,
  useFacebookLoginMutation,
  useGoogleLoginMutation,
  useRegisterMutation,
  useRefreshTokenMutation,
  useLogoutMutation,
  useGetCurrentUserQuery,
  useVerifyEmailMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
} = authApi;
