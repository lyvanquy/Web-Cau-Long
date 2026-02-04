import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import AnimatedInput from '@/components/common/AnimatedInput';
import EnhancedButton from '@/components/common/EnhancedButton';
import ImageBackground from '@/components/common/ImageBackground';
import { FormLoadingOverlay } from '@/components/common/LoadingStates';
import { useLoginMutation, useRegisterMutation } from '@/services/authApi';
import { loginSuccess } from '@/features/auth/authSlice';
import { api } from '@/services/api';
import { validatePhoneNumber, handlePhoneInput, preventNonNumericInput } from '@/utils/phoneValidation';
import FacebookLoginButton from '@/components/auth/FacebookLoginButton';
import GoogleLoginButton from '@/components/auth/GoogleLoginButton';

const DualAuthPage: React.FC = () => {
  const { t } = useTranslation();
  const [isRegisterActive, setIsRegisterActive] = useState(false);

  // Login states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginErrors, setLoginErrors] = useState<{ email?: string; password?: string }>({});

  // Register states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [registerErrors, setRegisterErrors] = useState<{
    firstName?: string;
    lastName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    phone?: string;
  }>({});
  const [successMessage, setSuccessMessage] = useState<string>('');

  // Social login errors
  const [facebookError, setFacebookError] = useState<string>('');
  const [googleError, setGoogleError] = useState<string>('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [login, { isLoading: isLoginLoading, error: loginError }] = useLoginMutation();
  const [register, { isLoading: isRegisterLoading, error: registerError }] = useRegisterMutation();

  // Get redirect path logic
  const getRedirectPath = () => {
    if (location.state?.from) {
      const from = location.state.from;
      if (typeof from === 'object' && from.pathname) {
        return from.pathname + (from.search || '') + (from.hash || '');
      }
      if (typeof from === 'string') {
        return from;
      }
    }
    return '/';
  };

  // Login validation
  const validateLoginForm = () => {
    const newErrors: { email?: string; password?: string } = {};
    let isValid = true;

    if (!loginEmail) {
      newErrors.email = 'Email là bắt buộc';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(loginEmail)) {
      newErrors.email = 'Email không hợp lệ';
      isValid = false;
    }

    if (!loginPassword) {
      newErrors.password = 'Mật khẩu là bắt buộc';
      isValid = false;
    } else if (loginPassword.length < 8) {
      newErrors.password = 'Mật khẩu phải có ít nhất 8 ký tự';
      isValid = false;
    }

    setLoginErrors(newErrors);
    return isValid;
  };

  // Register validation
  const validateRegisterForm = () => {
    const newErrors: {
      firstName?: string;
      lastName?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
      phone?: string;
    } = {};
    let isValid = true;

    if (!firstName.trim()) {
      newErrors.firstName = 'Tên là bắt buộc';
      isValid = false;
    }

    if (!lastName.trim()) {
      newErrors.lastName = 'Họ là bắt buộc';
      isValid = false;
    }

    if (!registerEmail) {
      newErrors.email = 'Email là bắt buộc';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(registerEmail)) {
      newErrors.email = 'Email không hợp lệ';
      isValid = false;
    }

    if (!registerPassword) {
      newErrors.password = 'Mật khẩu là bắt buộc';
      isValid = false;
    } else if (registerPassword.length < 8) {
      newErrors.password = 'Mật khẩu phải có ít nhất 8 ký tự';
      isValid = false;
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(registerPassword)) {
      newErrors.password = 'Mật khẩu phải chứa: ít nhất 1 chữ hoa, 1 chữ thường, 1 số và 1 ký tự đặc biệt (@$!%*?&)';
      isValid = false;
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Xác nhận mật khẩu là bắt buộc';
      isValid = false;
    } else if (registerPassword !== confirmPassword) {
      newErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
      isValid = false;
    }

    // Phone validation - optional but if provided must be valid
    const phoneValidation = validatePhoneNumber(phone, false);
    if (!phoneValidation.isValid) {
      newErrors.phone = phoneValidation.error || 'Số điện thoại không hợp lệ';
      isValid = false;
    }

    setRegisterErrors(newErrors);
    return isValid;
  };

  // Handle login submit
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateLoginForm()) return;

    try {
      const result = await login({ email: loginEmail, password: loginPassword }).unwrap();
      dispatch(loginSuccess(result));
      dispatch(api.util.invalidateTags(['CurrentUser']));
      setTimeout(() => {
        navigate(getRedirectPath(), { replace: true });
      }, 100);
    } catch (err: any) {
      // Error handled by RTK Query
    }
  };

  // Handle register submit
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateRegisterForm()) return;

    try {
      const result = await register({
        email: registerEmail,
        password: registerPassword,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim() || '',
      }).unwrap();

      setSuccessMessage(result.message || 'Tạo tài khoản thành công!');
      
      // Clear form
      setFirstName('');
      setLastName('');
      setRegisterEmail('');
      setRegisterPassword('');
      setConfirmPassword('');
      setPhone('');
      setRegisterErrors({});

      // Auto switch to login after 3 seconds
      setTimeout(() => {
        setIsRegisterActive(false);
      }, 3000);
    } catch (err: any) {
      setSuccessMessage('');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Image Background */}
      <ImageBackground 
        imageSrc="/images/login.jpg"
        fallbackImage="/images/auth-fallback.jpg"
        overlay={true}
        overlayOpacity={0.2}
        brightness={1.1}
        parallax={true}
        gradientOverlay="from-cyan-900/30 via-blue-800/10 to-teal-900/30"
      />

      {/* Main Container - Double Slider */}
      <div className="relative w-full max-w-6xl min-h-[600px] bg-white dark:bg-neutral-900 rounded-3xl overflow-hidden shadow-2xl z-10">
        
        {/* Mobile Mode Switcher */}
        <div className="xl:hidden flex justify-center py-4 relative z-30">
          <div className="flex rounded-lg bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm p-1 shadow-sm border border-white/20 dark:border-neutral-700/50">
            <button
              onClick={() => setIsRegisterActive(false)}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-all duration-300 transform ${
                !isRegisterActive
                  ? 'bg-cyan-500 text-white shadow-sm scale-105'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:scale-105'
              }`}
            >
              Đăng nhập
            </button>
            <button
              onClick={() => setIsRegisterActive(true)}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-all duration-300 transform ${
                isRegisterActive
                  ? 'bg-emerald-500 text-white shadow-sm scale-105'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:scale-105'
              }`}
            >
              Đăng ký
            </button>
          </div>
        </div>

        {/* Sign In Form */}
        <div className={`absolute xl:top-0 top-20 xl:h-full h-[calc(100%-5rem)] w-full xl:w-1/2 flex items-center justify-center p-3 sm:p-6 xl:p-12 left-0 bg-gradient-to-br from-white/95 to-blue-50/50 dark:from-neutral-900/95 dark:to-blue-950/50 backdrop-blur-sm transition-all duration-[800ms] ease-in-out ${
          isRegisterActive ? 'xl:transform xl:translate-x-full xl:opacity-0 xl:pointer-events-none z-10' : 'xl:transform xl:translate-x-0 opacity-100 z-20'
        } ${isRegisterActive ? 'opacity-0 pointer-events-none xl:opacity-0 xl:pointer-events-none' : 'opacity-100'}`} style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}>
          <div className="w-full max-w-xs sm:max-w-sm md:max-w-md">
            {/* Glass card container */}
            <div className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-2xl border border-white/20 dark:border-neutral-700/50 p-4 sm:p-6 lg:p-8 xl:p-10">
              <div className={`text-center mb-8 transition-all duration-700 ease-out ${
                isRegisterActive ? 'opacity-0 transform translate-y-6 scale-95' : 'opacity-100 transform translate-y-0 scale-100'
              }`} style={{ transitionDelay: isRegisterActive ? '0ms' : '300ms' }}>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-2">
                  Đăng nhập
                </h1>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Chào mừng bạn trở lại với chúng tôi
                </p>
              </div>

              {/* Login Error */}
              {(loginError || facebookError || googleError) && (
                <div className="mb-6 p-4 bg-red-50/80 dark:bg-red-900/30 border border-red-200/60 dark:border-red-700/50 text-red-700 dark:text-red-400 rounded-2xl backdrop-blur-sm">
                  <div className="flex items-center space-x-3">
                    <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-sm font-medium">
                      {facebookError || googleError || 
                       (typeof loginError === 'string'
                        ? loginError
                        : (loginError as any)?.data?.message ||
                          (loginError as any)?.message ||
                          'Đăng nhập thất bại')}
                    </p>
                  </div>
                </div>
              )}

              <FormLoadingOverlay isLoading={isLoginLoading} message="Đang đăng nhập...">
                <form onSubmit={handleLoginSubmit} className="space-y-6">
                  <div className="space-y-5">
                    <AnimatedInput
                      type="email"
                      label="Email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="Nhập email của bạn"
                      error={loginErrors.email}
                      animationType="crystal"
                      glowColor="ocean"
                      variant="floating"
                      required
                    />

                    <AnimatedInput
                      type="password"
                      label="Mật khẩu"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Nhập mật khẩu"
                      error={loginErrors.password}
                      showPasswordToggle
                      animationType="crystal"
                      glowColor="ocean"
                      variant="floating"
                      required
                    />

                    <div className="flex items-center justify-end text-sm">
                      <Link
                        to="/forgot-password"
                        className="text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 font-medium transition-colors duration-200"
                      >
                        Quên mật khẩu?
                      </Link>
                    </div>

                    <EnhancedButton
                      type="submit"
                      variant="primary"
                      size="lg"
                      fullWidth
                      gradient
                      loading={isLoginLoading}
                      loadingText="Đang đăng nhập..."
                      disabled={isLoginLoading}
                      className="!bg-gradient-to-r !from-cyan-500 !to-blue-600 hover:!from-cyan-600 hover:!to-blue-700 !shadow-lg hover:!shadow-xl !transform hover:!-translate-y-0.5 !transition-all !duration-200"
                    >
                      Đăng nhập
                    </EnhancedButton>
                  </div>
                </form>
              </FormLoadingOverlay>

              {/* Social Login */}
              <div className="mt-8">
                <div className="relative mb-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white/80 dark:bg-neutral-800/80 text-gray-500 dark:text-gray-400 backdrop-blur-sm rounded-full">
                      hoặc tiếp tục với
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FacebookLoginButton 
                    onError={(error) => {
                      setFacebookError(error);
                      setGoogleError('');
                      setTimeout(() => setFacebookError(''), 5000);
                    }}
                  />
                  <GoogleLoginButton 
                    onError={(error) => {
                      setGoogleError(error);
                      setFacebookError('');
                      setTimeout(() => setGoogleError(''), 5000);
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sign Up Form */}
        <div className={`absolute xl:top-0 top-20 xl:h-full h-[calc(100%-5rem)] w-full xl:w-1/2 flex items-center justify-center p-3 sm:p-6 xl:p-12 left-0 bg-gradient-to-br from-white/95 to-emerald-50/50 dark:from-neutral-900/95 dark:to-emerald-950/50 backdrop-blur-sm transition-all duration-[800ms] ease-in-out ${
          isRegisterActive ? 'opacity-100 z-20 xl:transform xl:translate-x-full' : 'xl:opacity-0 xl:pointer-events-none z-10 xl:transform xl:translate-x-0'
        } ${isRegisterActive ? 'opacity-100' : 'opacity-0 pointer-events-none xl:opacity-0 xl:pointer-events-none'}`} style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}>
          <div className="w-full max-w-xs sm:max-w-sm md:max-w-md overflow-y-auto max-h-full">
            {/* Glass card container */}
            <div className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-2xl border border-white/20 dark:border-neutral-700/50 p-4 sm:p-6 lg:p-8 xl:p-10">
              <div className={`text-center mb-8 transition-all duration-700 ease-out ${
                isRegisterActive ? 'opacity-100 transform translate-y-0 scale-100' : 'opacity-0 transform translate-y-6 scale-95'
              }`} style={{ transitionDelay: isRegisterActive ? '400ms' : '0ms' }}>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-2">
                  Đăng ký
                </h1>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Tạo tài khoản để bắt đầu hành trình
                </p>
              </div>

              {/* Success Message */}
              {successMessage && (
                <div className="mb-6 p-4 bg-green-50/80 dark:bg-green-900/30 border border-green-200/60 dark:border-green-700/50 text-green-700 dark:text-green-400 rounded-2xl backdrop-blur-sm">
                  <div className="flex items-center space-x-3">
                    <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="font-semibold">{successMessage}</p>
                      <p className="text-sm mt-1 opacity-80">
                        Tự động chuyển sang đăng nhập sau 3 giây...
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Register Error */}
              {registerError && !successMessage && (
                <div className="mb-6 p-4 bg-red-50/80 dark:bg-red-900/30 border border-red-200/60 dark:border-red-700/50 text-red-700 dark:text-red-400 rounded-2xl backdrop-blur-sm">
                  <div className="flex items-center space-x-3">
                    <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-sm font-medium">
                      {typeof registerError === 'string'
                        ? registerError
                        : (registerError as any)?.data?.message ||
                          (registerError as any)?.message ||
                          'Đăng ký thất bại'}
                    </p>
                  </div>
                </div>
              )}

              <FormLoadingOverlay isLoading={isRegisterLoading} message="Đang tạo tài khoản...">
                <form onSubmit={handleRegisterSubmit} className="space-y-5">
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <AnimatedInput
                        type="text"
                        label="Tên"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Tên của bạn"
                        error={registerErrors.firstName}
                        animationType="crystal"
                        glowColor="green"
                        variant="floating"
                        required
                      />
                      <AnimatedInput
                        type="text"
                        label="Họ"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Họ của bạn"
                        error={registerErrors.lastName}
                        animationType="crystal"
                        glowColor="green"
                        variant="floating"
                        required
                      />
                    </div>

                    <AnimatedInput
                      type="email"
                      label="Email"
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      placeholder="Nhập email của bạn"
                      error={registerErrors.email}
                      animationType="crystal"
                      glowColor="green"
                      variant="floating"
                      required
                    />

                    <AnimatedInput
                      type="tel"
                      label="Số điện thoại (tùy chọn)"
                      value={phone}
                      onChange={(e) => {
                        const cleanValue = handlePhoneInput(e);
                        setPhone(cleanValue);
                      }}
                      onKeyDown={preventNonNumericInput}
                      placeholder="Nhập số điện thoại"
                      error={registerErrors.phone}
                      animationType="crystal"
                      glowColor="green"
                      variant="floating"
                      maxLength={10}
                    />

                    <AnimatedInput
                      type="password"
                      label="Mật khẩu"
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      placeholder="Nhập mật khẩu"
                      error={registerErrors.password}
                      showPasswordToggle
                      animationType="crystal"
                      glowColor="green"
                      variant="floating"
                      required
                    />

                    <AnimatedInput
                      type="password"
                      label="Xác nhận mật khẩu"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Nhập lại mật khẩu"
                      error={registerErrors.confirmPassword}
                      showPasswordToggle
                      animationType="crystal"
                      glowColor="green"
                      variant="floating"
                      required
                    />

                    <div className="flex items-center space-x-2 text-sm">
                      <input type="checkbox" required className="w-4 h-4 text-emerald-600 bg-gray-100 border-gray-300 rounded focus:ring-emerald-500 focus:ring-2" />
                      <span className="text-gray-600 dark:text-gray-400">
                        Tôi đồng ý với <a href="#" className="text-emerald-600 hover:text-emerald-700 font-medium">Điều khoản sử dụng</a> và <a href="#" className="text-emerald-600 hover:text-emerald-700 font-medium">Chính sách bảo mật</a>
                      </span>
                    </div>

                    <EnhancedButton
                      type="submit"
                      variant="success"
                      size="lg"
                      fullWidth
                      gradient
                      loading={isRegisterLoading}
                      loadingText="Đang tạo tài khoản..."
                      disabled={isRegisterLoading}
                      className="!bg-gradient-to-r !from-emerald-500 !to-green-600 hover:!from-emerald-600 hover:!to-green-700 !shadow-lg hover:!shadow-xl !transform hover:!-translate-y-0.5 !transition-all !duration-200"
                    >
                      Tạo tài khoản
                    </EnhancedButton>
                  </div>
                </form>
              </FormLoadingOverlay>
            </div>
          </div>
        </div>

        {/* GIF Background covering entire container */}
        <div className="absolute inset-0 w-full h-full z-10">
          <img 
            src="https://i.pinimg.com/originals/1c/55/d1/1c55d12bb4ddc8d98c2414cf30ca3c4f.gif" 
            alt="Full Background" 
            className="w-full h-full object-cover"
            style={{ objectPosition: 'center center' }}
          />
        </div>

        {/* Overlay Container - Hidden on mobile */}
        <div className={`hidden xl:block absolute top-0 left-1/2 w-1/2 h-full overflow-hidden z-30 transition-all duration-[800ms] ease-in-out ${
          isRegisterActive ? 'transform -translate-x-full' : ''
        }`} style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}>
          
          <div className={`relative -left-full w-[200%] h-full transition-all duration-[800ms] ease-in-out ${
            isRegisterActive ? 'transform translate-x-1/2' : ''
          }`} style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}>
            {/* Login Overlay Panel - Right side */}
            <div className="absolute top-0 right-0 w-1/2 h-full">
              <div className="flex items-center justify-center h-full text-center p-12 text-white relative overflow-hidden">
                
                {/* Content */}
                <div className="relative z-10 max-w-md">
                  <h2 className="text-4xl font-bold mb-6 text-white drop-shadow-2xl" style={{ textShadow: '2px 4px 8px rgba(0,0,0,0.8), 0 0 20px rgba(0,0,0,0.5)' }}>
                    Chào mừng trở lại!
                  </h2>
                  <p className="text-xl mb-8 text-white/95 leading-relaxed drop-shadow-xl" style={{ textShadow: '1px 2px 4px rgba(0,0,0,0.7)' }}>
                    Đăng nhập để tiếp tục hành trình mua sắm cầu lông của bạn
                  </p>
                  <p className="text-lg mb-8 text-white/90 drop-shadow-lg" style={{ textShadow: '1px 2px 4px rgba(0,0,0,0.6)' }}>Chưa có tài khoản?</p>
                  <button
                    onClick={() => setIsRegisterActive(true)}
                    className="border-2 border-white text-white hover:bg-white hover:text-cyan-600 px-8 py-3 rounded-full font-semibold transition-all duration-300 hover:scale-110 hover:shadow-xl hover:-translate-y-1"
                    style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}
                  >
                    Đăng ký ngay
                  </button>
                </div>
              </div>
            </div>
            
            {/* Register Overlay Panel - Left side */}
            <div className="absolute top-0 left-0 w-1/2 h-full">
              <div className="flex items-center justify-center h-full text-center p-12 text-white relative overflow-hidden">
                
                {/* Content */}
                <div className="relative z-10 max-w-md">
                  <h2 className="text-4xl font-bold mb-6 text-white drop-shadow-2xl" style={{ textShadow: '2px 4px 8px rgba(0,0,0,0.8), 0 0 20px rgba(0,0,0,0.5)' }}>
                    Xin chào bạn mới!
                  </h2>
                  <p className="text-xl mb-8 text-white/95 leading-relaxed drop-shadow-xl" style={{ textShadow: '1px 2px 4px rgba(0,0,0,0.7)' }}>
                    Tạo tài khoản để trải nghiệm mua sắm tuyệt vời
                  </p>
                  <p className="text-lg mb-8 text-white/90 drop-shadow-lg" style={{ textShadow: '1px 2px 4px rgba(0,0,0,0.6)' }}>Đã có tài khoản?</p>
                  <button
                    onClick={() => setIsRegisterActive(false)}
                    className="border-2 border-white text-white hover:bg-white hover:text-emerald-600 px-8 py-3 rounded-full font-semibold transition-all duration-300 hover:scale-110 hover:shadow-xl hover:-translate-y-1"
                    style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}
                  >
                    Đăng nhập
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DualAuthPage;