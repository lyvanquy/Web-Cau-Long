import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AnimatedInput from '@/components/common/AnimatedInput';
import EnhancedButton from '@/components/common/EnhancedButton';
import { useForgotPasswordMutation } from '@/services/authApi';

const ForgotPasswordPage: React.FC = () => {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [forgotPassword, { isLoading, error }] = useForgotPasswordMutation();

  const validateEmail = (email: string) => {
    if (!email) {
      return t('auth.forgotPassword.validation.emailRequired');
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      return t('auth.forgotPassword.validation.emailInvalid');
    }
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const emailValidationError = validateEmail(email);
    if (emailValidationError) {
      setEmailError(emailValidationError);
      return;
    }

    setEmailError('');

    try {
      const result = await forgotPassword({ email }).unwrap();

      // Show success message to user
      setSuccessMessage(result.message || 'Đã gửi email đặt lại mật khẩu. Vui lòng kiểm tra email của bạn.');
      setIsSuccess(true);

      // Clear form
      setEmail('');
      setEmailError('');
    } catch (err: any) {
      // Error is already handled by RTK Query and displayed in UI
      setIsSuccess(false);
      setSuccessMessage('');
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 dark:from-neutral-900 dark:via-neutral-800 dark:to-neutral-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Glass Card */}
          <div className="glass backdrop-blur-xl bg-white/80 dark:bg-neutral-800/80 border border-white/20 dark:border-neutral-700/30 rounded-2xl shadow-2xl p-8 animate-fade-in-scale">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg animate-bounce-in">
                <svg className="w-8 h-8 text-white animate-float" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ animationDelay: '0.5s' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-neutral-800 dark:text-white mb-2 animate-fade-in-up">
                <span className="bg-gradient-to-r from-green-700 via-green-600 to-green-800 bg-clip-text text-transparent drop-shadow-sm">
                  {t('common.success')}
                </span>
              </h1>
              <p className="text-neutral-600 dark:text-neutral-400 text-sm mb-8 animate-slide-in-left" style={{ animationDelay: '0.3s' }}>
                {successMessage || t('auth.forgotPassword.successMessage')}
              </p>
              <Link
                to="/login"
                className="inline-flex items-center px-6 py-3 text-sm font-medium rounded-xl text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 animate-fade-in-up"
                style={{ animationDelay: '0.4s' }}
              >
                <svg
                  className="h-4 w-4 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
                {t('auth.forgotPassword.backToLogin')}
              </Link>
            </div>
          </div>
          
          {/* Background Elements */}
          <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-green-200/20 dark:bg-green-800/10 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-green-300/20 dark:bg-green-700/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 dark:from-neutral-900 dark:via-neutral-800 dark:to-neutral-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Glass Card */}
        <div className="glass backdrop-blur-xl bg-white/80 dark:bg-neutral-800/80 border border-white/20 dark:border-neutral-700/30 rounded-2xl shadow-2xl p-8 animate-fade-in-scale">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg animate-bounce-in">
              <svg className="w-8 h-8 text-white animate-float" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ animationDelay: '0.5s' }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-neutral-800 dark:text-white mb-2 animate-fade-in-up">
              <span className="bg-gradient-to-r from-blue-700 via-blue-600 to-blue-800 bg-clip-text text-transparent drop-shadow-sm">
                {t('auth.forgotPassword.title')}
              </span>
            </h1>
            <p className="text-neutral-600 dark:text-neutral-400 text-sm animate-slide-in-left" style={{ animationDelay: '0.3s' }}>
              {t('auth.forgotPassword.subtitle')}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/30 dark:to-red-800/30 border border-red-200 dark:border-red-700/50 text-red-700 dark:text-red-400 rounded-xl backdrop-blur-sm animate-shake">
              <div className="flex items-center space-x-2">
                <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xs font-bold">!</span>
                </div>
                <p className="text-sm font-medium">
                  {typeof error === 'string'
                    ? error
                    : (error as any)?.data?.message ||
                      (error as any)?.message ||
                      t('auth.forgotPassword.errors.sendFailed')}
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-6 animate-slide-in-bottom" style={{ animationDelay: '0.1s' }}>
              <AnimatedInput
                type="email"
                label={t('auth.forgotPassword.emailLabel')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isLoading) {
                    e.preventDefault();
                    handleSubmit(e as any);
                  }
                }}
                placeholder={t('auth.forgotPassword.emailPlaceholder')}
                error={emailError}
                animationType="glow"
                glowColor="blue"
                required
              />
            </div>

            <div className="mb-6 animate-slide-in-bottom" style={{ animationDelay: '0.2s' }}>
              <EnhancedButton
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                gradient
                loading={isLoading}
                loadingText="Đang gửi email..."
                disabled={isLoading}
                className="shadow-lg shadow-blue-500/25"
              >
                {t('auth.forgotPassword.sendResetLinkButton')}
              </EnhancedButton>
            </div>
          </form>

          {/* Footer */}
          <div className="text-center animate-slide-in-right" style={{ animationDelay: '0.3s' }}>
            <Link
              to="/login"
              className="inline-flex items-center text-sm text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 font-medium transition-all duration-200 hover:underline decoration-2 underline-offset-2 animate-fade-in-up"
              style={{ animationDelay: '0.4s' }}
            >
              <svg
                className="h-4 w-4 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              {t('auth.forgotPassword.backToLogin')}
            </Link>
          </div>
        </div>
        
        {/* Background Elements */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-200/20 dark:bg-blue-800/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-300/20 dark:bg-blue-700/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
