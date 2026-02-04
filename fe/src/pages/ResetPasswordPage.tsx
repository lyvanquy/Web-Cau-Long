import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AnimatedInput from '@/components/common/AnimatedInput';
import EnhancedButton from '@/components/common/EnhancedButton';
import { useResetPasswordMutation } from '@/services/authApi';

const ResetPasswordPage: React.FC = () => {
  const { t } = useTranslation();
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [errors, setErrors] = useState<{
    password?: string;
    confirmPassword?: string;
  }>({});
  const [successMessage, setSuccessMessage] = useState('');

  const [resetPassword, { isLoading, error }] = useResetPasswordMutation();

  // Check if token exists
  useEffect(() => {
    if (!token) {
      navigate('/forgot-password', { replace: true });
    }
  }, [token, navigate]);

  // Clear errors when inputs change
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    if (errors.password) {
      setErrors(prev => ({ ...prev, password: undefined }));
    }
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setConfirmPassword(e.target.value);
    if (errors.confirmPassword) {
      setErrors(prev => ({ ...prev, confirmPassword: undefined }));
    }
  };

  const validateForm = () => {
    const newErrors: {
      password?: string;
      confirmPassword?: string;
    } = {};
    let isValid = true;

    // Trim whitespace to avoid issues with spaces
    const trimmedPassword = password.trim();
    const trimmedConfirmPassword = confirmPassword.trim();

    if (!trimmedPassword) {
      newErrors.password = 'Mật khẩu không được để trống';
      isValid = false;
    } else if (trimmedPassword.length < 6) {
      newErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự';
      isValid = false;
    }

    if (!trimmedConfirmPassword) {
      newErrors.confirmPassword = 'Vui lòng xác nhận mật khẩu';
      isValid = false;
    } else if (trimmedPassword !== trimmedConfirmPassword) {
      newErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm() || !token) return;

    try {
      const result = await resetPassword({ token, password, confirmPassword }).unwrap();

      // Show success message to user
      setSuccessMessage(result.message || 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập ngay bây giờ.');
      setIsSuccess(true);

      // Clear form
      setPassword('');
      setConfirmPassword('');
      setErrors({});

      // Auto redirect after 3 seconds to give user time to read the message
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 3000);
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
                  Thành công!
                </span>
              </h1>
              <p className="text-neutral-600 dark:text-neutral-400 text-sm mb-8 animate-slide-in-left" style={{ animationDelay: '0.3s' }}>
                {successMessage}
              </p>
              <div className="animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
                <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-4">
                  Bạn sẽ được chuyển đến trang đăng nhập sau <span className="text-green-600 font-bold animate-glow">3 giây</span>...
                </p>
                <Link
                  to="/login"
                  className="inline-flex items-center px-6 py-3 text-sm font-medium rounded-xl text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40"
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
                      d="M11 16l-4-4m0 0l4-4m-4 4h14"
                    />
                  </svg>
                  Đăng nhập ngay
                </Link>
              </div>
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
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-neutral-800 dark:text-white mb-2 animate-fade-in-up">
              <span className="bg-gradient-to-r from-blue-700 via-blue-600 to-blue-800 bg-clip-text text-transparent drop-shadow-sm">
                Đặt lại mật khẩu
              </span>
            </h1>
            <p className="text-neutral-600 dark:text-neutral-400 text-sm animate-slide-in-left" style={{ animationDelay: '0.3s' }}>
              Nhập mật khẩu mới cho tài khoản của bạn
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
                      'Đặt lại mật khẩu thất bại. Vui lòng thử lại!'}
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="animate-slide-in-bottom" style={{ animationDelay: '0.1s' }}>
              <AnimatedInput
                type="password"
                label="Mật khẩu mới *"
                value={password}
                onChange={handlePasswordChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isLoading) {
                    e.preventDefault();
                    handleSubmit(e as any);
                  }
                }}
                placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
                error={errors.password}
                showPasswordToggle
                animationType="glow"
                glowColor="blue"
                required
              />
            </div>

            <div className="animate-slide-in-bottom" style={{ animationDelay: '0.2s' }}>
              <AnimatedInput
                type="password"
                label="Xác nhận mật khẩu *"
                value={confirmPassword}
                onChange={handleConfirmPasswordChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isLoading) {
                    e.preventDefault();
                    handleSubmit(e as any);
                  }
                }}
                placeholder="Nhập lại mật khẩu mới"
                error={errors.confirmPassword}
                showPasswordToggle
                animationType="ripple"
                glowColor="green"
                required
              />
            </div>

            <div className="pt-2 animate-slide-in-bottom" style={{ animationDelay: '0.3s' }}>
              <EnhancedButton
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                gradient
                loading={isLoading}
                loadingText="Đang đặt lại mật khẩu..."
                disabled={isLoading}
                className="shadow-lg shadow-blue-500/25"
              >
                Đặt lại mật khẩu
              </EnhancedButton>
            </div>

          </form>

          {/* Footer */}
          <div className="text-center mt-8 animate-slide-in-right" style={{ animationDelay: '0.4s' }}>
            <p className="text-neutral-600 dark:text-neutral-400 text-sm mb-2">
              Nhớ mật khẩu?{' '}
              <Link
                to="/login"
                className="text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 font-medium transition-all duration-200 hover:underline decoration-2 underline-offset-2"
              >
                Đăng nhập ngay
              </Link>
            </p>
            <Link
              to="/forgot-password"
              className="inline-flex items-center text-sm text-neutral-500 dark:text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-all duration-200 hover:underline decoration-2 underline-offset-2"
            >
              <svg
                className="h-4 w-4 mr-1"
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
              Quay lại quên mật khẩu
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

export default ResetPasswordPage;
