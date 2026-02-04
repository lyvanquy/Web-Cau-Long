import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
// Simple SVG icons to avoid display issues
import SimpleInput from '@/components/common/SimpleInput';
import AnimatedInput from '@/components/common/AnimatedInput';
import EnhancedButton from '@/components/common/EnhancedButton';
import ImageBackground from '@/components/common/ImageBackground';
import { FormLoadingOverlay } from '@/components/common/LoadingStates';
import { useLoginMutation } from '@/services/authApi';
import { loginSuccess } from '@/features/auth/authSlice';
import { api } from '@/services/api';
import FacebookLoginButton from '@/components/auth/FacebookLoginButton';
import GoogleLoginButton from '@/components/auth/GoogleLoginButton';

const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  );
  const [facebookError, setFacebookError] = useState<string>('');
  const [googleError, setGoogleError] = useState<string>('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [login, { isLoading, error }] = useLoginMutation();

  // Enhanced logic for getting redirect path - same as social login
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

  const redirectPath = getRedirectPath();

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};
    let isValid = true;

    if (!email) {
      newErrors.email = t('auth.login.validation.emailRequired');
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = t('auth.login.validation.emailInvalid');
      isValid = false;
    }

    if (!password) {
      newErrors.password = t('auth.login.validation.passwordRequired');
      isValid = false;
    } else if (password.length < 6) {
      newErrors.password = t('auth.login.validation.passwordMinLength');
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const result = await login({ email, password }).unwrap();

      // Dispatch success to Redux store
      dispatch(loginSuccess(result));

      // Force refresh API cache to get fresh user data
      dispatch(api.util.invalidateTags(['CurrentUser']));

      // Redirect to the page they were trying to access - same as social login
      setTimeout(() => {
        navigate(redirectPath, { replace: true });
      }, 100);
    } catch (err: any) {
      // Error is already handled by RTK Query and displayed in UI
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-2 sm:p-4 md:p-6 relative">
      {/* Image Background */}
      <ImageBackground 
        imageSrc="/images/auth-background.jpg"
        fallbackImage="/images/auth-fallback.jpg"
        overlay={true}
        overlayOpacity={0.3}
        brightness={1.2}
        parallax={true}
        gradientOverlay="from-blue-900/40 via-blue-800/20 to-blue-900/40"
      />
      
      <div className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg relative z-10">
        {/* Glass Card */}
        <div className="glass backdrop-blur-lg bg-white/70 dark:bg-neutral-800/70 border border-white/30 dark:border-neutral-700/40 rounded-xl sm:rounded-2xl shadow-2xl p-3 sm:p-6 md:p-8 animate-fade-in-scale">
          {/* Header */}
          <div className="text-center mb-4 sm:mb-6 md:mb-8">
            <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 mx-auto mb-3 sm:mb-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg animate-bounce-in">
              <svg className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-white animate-float" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h1 className="text-2xl sm:text-2xl md:text-3xl lg:text-3xl font-bold text-neutral-800 dark:text-white mb-2 animate-fade-in-up">
              <span className="bg-gradient-to-r from-blue-700 via-blue-600 to-blue-800 bg-clip-text text-transparent drop-shadow-sm">
                {t('auth.login.title')}
              </span>
            </h1>
            <p className="text-neutral-600 dark:text-neutral-400 text-xs sm:text-sm animate-slide-in-left px-2" style={{ animationDelay: '0.3s' }}>
              {t('auth.login.subtitle')}
            </p>
          </div>

          {/* Error Message */}
          {(error || facebookError || googleError) && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/30 dark:to-red-800/30 border border-red-200 dark:border-red-700/50 text-red-700 dark:text-red-400 rounded-lg sm:rounded-xl backdrop-blur-sm animate-shake">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xs font-bold">!</span>
                </div>
                <p className="text-xs sm:text-sm font-medium">
                  {facebookError || googleError || 
                   (typeof error === 'string'
                    ? error
                    : (error as any)?.data?.message ||
                      (error as any)?.message ||
                      t('auth.login.errors.invalidCredentials'))}
                </p>
              </div>
            </div>
          )}

          {/* Form */}
          <FormLoadingOverlay isLoading={isLoading} message="Đang đăng nhập...">
            <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-5 md:space-y-6">
              <div className="animate-slide-in-bottom" style={{ animationDelay: '0.1s' }}>
                <AnimatedInput
                  type="email"
                  label={t('auth.login.emailLabel')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !isLoading) {
                      e.preventDefault();
                      handleSubmit(e as any);
                    }
                  }}
                  placeholder={t('auth.login.emailPlaceholder')}
                  error={errors.email}
                  animationType="aurora"
                  glowColor="ocean"
                  variant="default"
                  required
                />
              </div>

              <div className="animate-slide-in-bottom" style={{ animationDelay: '0.2s' }}>
                <AnimatedInput
                  type="password"
                  label={t('auth.login.passwordLabel')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !isLoading) {
                      e.preventDefault();
                      handleSubmit(e as any);
                    }
                  }}
                  placeholder={t('auth.login.passwordPlaceholder')}
                  error={errors.password}
                  showPasswordToggle
                  animationType="aurora"
                  glowColor="ocean"
                  variant="default"
                  required
                />
                
                {/* Forgot Password Link */}
                <div className="mt-2 text-right">
                  <Link
                    to="/forgot-password"
                    className="text-xs sm:text-sm text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 font-medium transition-all duration-200 hover:underline decoration-2 underline-offset-2 animate-fade-in-up"
                    style={{ animationDelay: '0.25s' }}
                  >
                    {t('auth.login.forgotPassword')}
                  </Link>
                </div>
              </div>

              <div className="pt-2 sm:pt-4">
                <EnhancedButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  gradient
                  loading={isLoading}
                  loadingText="Đang đăng nhập..."
                  disabled={isLoading}
                  className="animate-slide-in-bottom shadow-lg shadow-blue-500/25 h-11 sm:h-12 text-sm sm:text-base"
                  style={{ animationDelay: '0.3s' }}
                >
                  {t('auth.login.signInButton')}
                </EnhancedButton>
              </div>
            </form>
          </FormLoadingOverlay>

          {/* Modern Divider */}
          <div className="my-4 sm:my-6 flex items-center animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-neutral-300 dark:via-neutral-600 to-transparent"></div>
            <span className="mx-3 sm:mx-4 text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 bg-white/80 dark:bg-neutral-800/80 px-2 sm:px-3 py-1 rounded-full backdrop-blur-sm border border-neutral-200 dark:border-neutral-700 animate-bounce-in hover-text-glow" style={{ animationDelay: '0.5s' }}>
              hoặc
            </span>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-neutral-300 dark:via-neutral-600 to-transparent"></div>
          </div>

          {/* Social Login Buttons */}
          <div className="space-y-2 sm:space-y-0 sm:grid sm:grid-cols-2 sm:gap-4 mb-6 sm:mb-8">
            <div className="animate-slide-in-bottom" style={{ animationDelay: '0.5s' }}>
              <FacebookLoginButton 
                className="h-10 sm:h-11 md:h-12"
                onError={(error) => {
                  setFacebookError(error);
                  setGoogleError('');
                  setTimeout(() => setFacebookError(''), 5000);
                }}
              />
            </div>
            
            <div className="animate-slide-in-bottom" style={{ animationDelay: '0.6s' }}>
              <GoogleLoginButton 
                className="h-10 sm:h-11 md:h-12"
                onError={(error) => {
                  setGoogleError(error);
                  setFacebookError('');
                  setTimeout(() => setGoogleError(''), 5000);
                }}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="text-center animate-slide-in-right" style={{ animationDelay: '0.7s' }}>
            <p className="text-neutral-600 dark:text-neutral-400 text-xs sm:text-sm">
              <span className="animate-fade-in-up" style={{ animationDelay: '0.8s' }}>
                {t('auth.login.noAccount')}{' '}
              </span>
              <Link
                to="/register"
                className="text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 font-semibold transition-all duration-200 hover:underline decoration-2 underline-offset-2 hover-text-glow animate-glow"
                style={{ animationDelay: '0.9s' }}
              >
                {t('auth.login.signUpLink')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
