import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useFacebookLoginMutation } from '@/services/authApi';
import { loginSuccess } from '@/features/auth/authSlice';
import { facebookService } from '@/services/facebookApi';
import { api } from '@/services/api';
import EnhancedButton from '@/components/common/EnhancedButton';

interface FacebookLoginButtonProps {
  className?: string;
  onError?: (error: string) => void;
}

const FacebookLoginButton: React.FC<FacebookLoginButtonProps> = ({
  className = '',
  onError,
}) => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [facebookLogin] = useFacebookLoginMutation();

  // Cải thiện logic lấy redirect path
  const getRedirectPath = () => {
    if (location.state?.from) {
      const from = location.state.from;
      
      // from là object {pathname, search, hash}
      if (typeof from === 'object' && from.pathname) {
        const fullPath = from.pathname + (from.search || '') + (from.hash || '');
        return fullPath;
      }
      
      // from là string (fallback)
      if (typeof from === 'string') {
        return from;
      }
    }
    return '/';
  };

  const handleFacebookLogin = async () => {
    const redirectPath = getRedirectPath();
    
    setIsLoading(true);

    try {
      // Step 1: Login with Facebook and get access token
      const authResponse = await facebookService.login();

      // Step 2: Send access token to our backend
      const result = await facebookLogin({
        accessToken: authResponse.accessToken,
      }).unwrap();

      // Step 3: Dispatch success to Redux store
      dispatch(loginSuccess(result));

      // Step 4: Force refresh API cache to get fresh user data
      dispatch(api.util.invalidateTags(['CurrentUser']));

      // Step 5: Wait a moment for Redux state to update, then redirect
      
      // Use a short delay to ensure Redux state is updated
      setTimeout(() => {
            navigate(redirectPath, { replace: true });
          }, 100);

    } catch (error: any) {
      
      let errorMessage = 'Đăng nhập Facebook thất bại';
      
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
      onClick={handleFacebookLogin}
      loading={isLoading}
      loadingText={t('auth.facebook.connecting') || 'Đang kết nối...'}
      fullWidth
      className={`
        relative overflow-hidden group
        !border-[#1877F2] !text-[#1877F2] 
        hover:!bg-[#1877F2] hover:!text-white hover:!border-[#1877F2]
        dark:!border-[#1877F2] dark:!text-[#1877F2] 
        dark:hover:!bg-[#1877F2] dark:hover:!text-white
        transition-all duration-300 ease-out
        shadow-lg hover:shadow-xl hover:shadow-[#1877F2]/25
        transform hover:scale-105 active:scale-95
        ${className}
      `}
      leftIcon={
        <div className="relative">
          <svg
            className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:scale-110"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
          </svg>
          {/* Animated background */}
          <div className="absolute inset-0 bg-[#1877F2] rounded-full scale-0 group-hover:scale-150 transition-transform duration-300 -z-10"></div>
        </div>
      }
    >
      <span className="font-semibold text-sm">
        Facebook
      </span>
    </EnhancedButton>
  );
};

export default FacebookLoginButton;