import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useGoogleLoginMutation } from '@/services/authApi';
import { loginSuccess } from '@/features/auth/authSlice';
import { googleService } from '@/services/googleApi';
import { api } from '@/services/api';
import EnhancedButton from '@/components/common/EnhancedButton';

interface GoogleLoginButtonProps {
  className?: string;
  onError?: (error: string) => void;
}

const GoogleLoginButton: React.FC<GoogleLoginButtonProps> = ({
  className = '',
  onError,
}) => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [googleLogin] = useGoogleLoginMutation();

  // Enhanced logic for getting redirect path - same as Facebook
  const getRedirectPath = () => {
    if (location.state?.from) {
      const from = location.state.from;
      
      // from is object {pathname, search, hash}
      if (typeof from === 'object' && from.pathname) {
        const fullPath = from.pathname + (from.search || '') + (from.hash || '');
        return fullPath;
      }
      
      // from is string (fallback)
      if (typeof from === 'string') {
        return from;
      }
    }
    return '/';
  };

  const handleGoogleLogin = async () => {
    const redirectPath = getRedirectPath();
    
    setIsLoading(true);

    try {
      // Step 1: Login with Google and get tokens
      const authResponse = await googleService.login();

      console.log('🚀 Google auth response:', authResponse);

      // Step 2: Send tokens to our backend
      const result = await googleLogin({
        idToken: authResponse.id_token,
        accessToken: authResponse.access_token,
      }).unwrap();

      console.log('✅ Backend login successful:', result);
      console.log('🖼️ User avatar from Google:', result.user?.avatar);

      // Step 3: Dispatch success to Redux store
      dispatch(loginSuccess(result));

      // Step 4: Force refresh API cache to get fresh user data immediately
      dispatch(api.util.invalidateTags(['CurrentUser']));

      // Step 5: Wait a moment for Redux state to update, then redirect - same as Facebook
      setTimeout(() => {
        navigate(redirectPath, { replace: true });
      }, 100);
    } catch (error: any) {
      console.error('❌ Google login failed:', error);
      
      let errorMessage = 'Đăng nhập Google thất bại';
      
      if (typeof error === 'string') {
        errorMessage = error;
      } else if (error?.message) {
        errorMessage = error.message;
      } else if (error?.data?.message) {
        errorMessage = error.data.message;
      }

      if (onError) {
        onError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <EnhancedButton
      variant="outline"
      size="lg"
      onClick={handleGoogleLogin}
      loading={isLoading}
      loadingText={t('auth.google.connecting') || 'Đang kết nối...'}
      fullWidth
      className={`
        relative overflow-hidden group
        !border-[#4285F4] !text-[#4285F4] 
        hover:!bg-gradient-to-r hover:!from-[#4285F4] hover:!to-[#34A853] hover:!text-white hover:!border-transparent
        dark:!border-[#4285F4] dark:!text-[#4285F4] 
        dark:hover:!bg-gradient-to-r dark:hover:!from-[#4285F4] dark:hover:!to-[#34A853] dark:hover:!text-white
        transition-all duration-300 ease-out
        shadow-lg hover:shadow-xl hover:shadow-[#4285F4]/25
        transform hover:scale-105 active:scale-95
        ${className}
      `}
      leftIcon={
        <div className="relative">
          <svg
            className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:scale-110"
            viewBox="0 0 24 24"
          >
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          {/* Animated background */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#4285F4] to-[#34A853] rounded-full scale-0 group-hover:scale-150 transition-transform duration-300 -z-10"></div>
        </div>
      }
    >
      <span className="font-semibold text-sm">
        Google
      </span>
    </EnhancedButton>
  );
};

export default GoogleLoginButton;