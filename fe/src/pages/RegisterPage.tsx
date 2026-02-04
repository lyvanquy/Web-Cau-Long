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
import { useRegisterMutation } from '@/services/authApi';
import { loginSuccess } from '@/features/auth/authSlice';
import { validatePhoneNumber, handlePhoneInput, preventNonNumericInput } from '@/utils/phoneValidation';

const RegisterPage: React.FC = () => {
  const { t } = useTranslation();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<{
    firstName?: string;
    lastName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    phone?: string;
  }>({});
  const [successMessage, setSuccessMessage] = useState<string>('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [register, { isLoading, error }] = useRegisterMutation();

  const validateForm = () => {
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
      newErrors.firstName = t('auth.register.validation.firstNameRequired');
      isValid = false;
    }

    if (!lastName.trim()) {
      newErrors.lastName = t('auth.register.validation.lastNameRequired');
      isValid = false;
    }

    if (!email) {
      newErrors.email = t('auth.register.validation.emailRequired');
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = t('auth.register.validation.emailInvalid');
      isValid = false;
    }

    if (!password) {
      newErrors.password = t('auth.register.validation.passwordRequired');
      isValid = false;
    } else if (password.length < 6) {
      newErrors.password = t('auth.register.validation.passwordMinLength');
      isValid = false;
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = t('auth.register.validation.confirmPasswordRequired');
      isValid = false;
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = t('auth.register.validation.confirmPasswordMismatch');
      isValid = false;
    }

    // Phone validation - optional but if provided must be valid
    const phoneValidation = validatePhoneNumber(phone, false);
    if (!phoneValidation.isValid) {
      newErrors.phone = phoneValidation.error || 'Số điện thoại không hợp lệ';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const result = await register({
        email,
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim() || '', // Phone is optional
      }).unwrap();

      // Show success message to user
      setSuccessMessage(
        result.message ||
          t('auth.register.success.message')
      );

      // Clear form
      setFirstName('');
      setLastName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setPhone('');
      setErrors({});

      // Auto redirect after 3 seconds to give user time to read the message
      // Preserve location state to maintain redirect path
      setTimeout(() => {
        navigate('/login', { 
          replace: true,
          state: location.state // Preserve redirect state from ProtectedRoute
        });
      }, 3000);
    } catch (err: any) {
      // Clear any previous success message
      setSuccessMessage('');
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
        gradientOverlay="from-green-900/40 via-blue-800/20 to-green-900/40"
      />
      
      <div className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg relative z-10">

        {/* Glass Card */}
        <div className="glass backdrop-blur-lg bg-white/70 dark:bg-neutral-800/70 border border-white/30 dark:border-neutral-700/40 rounded-xl sm:rounded-2xl shadow-2xl p-3 sm:p-6 md:p-8 animate-fade-in-scale">
          {/* Header */}
          <div className="text-center mb-4 sm:mb-6 md:mb-8">
            <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 mx-auto mb-3 sm:mb-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg animate-bounce-in">
              <svg className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-white animate-float" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ animationDelay: '0.5s' }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
            <h1 className="text-2xl sm:text-2xl md:text-3xl lg:text-3xl font-bold text-neutral-800 dark:text-white mb-2 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <span className="bg-gradient-to-r from-blue-700 via-blue-600 to-blue-800 bg-clip-text text-transparent drop-shadow-sm">
                {t('auth.register.title')}
              </span>
            </h1>
            <p className="text-neutral-600 dark:text-neutral-400 text-xs sm:text-sm animate-slide-in-right px-2" style={{ animationDelay: '0.4s' }}>
              <span className="animate-glow">{t('auth.register.subtitle')}</span> {t('auth.register.benefits')}
            </p>
          </div>

          {/* Success Message */}
          {successMessage && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 border border-green-200 dark:border-green-700/50 text-green-700 dark:text-green-400 rounded-lg sm:rounded-xl backdrop-blur-sm animate-fade-in-scale">
              <div className="flex items-start space-x-2 sm:space-x-3">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-green-500 flex-shrink-0 mt-0.5 animate-bounce-in" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="font-semibold text-sm sm:text-base animate-slide-in-left">{successMessage}</p>
                  <p className="text-xs sm:text-sm mt-1 opacity-80 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                    {t('auth.register.success.redirect')} <span className="text-green-600 font-bold animate-glow">3 {t('auth.register.success.seconds')}</span>...
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && !successMessage && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/30 dark:to-red-800/30 border border-red-200 dark:border-red-700/50 text-red-700 dark:text-red-400 rounded-lg sm:rounded-xl backdrop-blur-sm animate-shake">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xs font-bold">!</span>
                </div>
                <p className="text-xs sm:text-sm font-medium">
                  {typeof error === 'string'
                    ? error
                    : (error as any)?.data?.message ||
                      (error as any)?.message ||
                      t('auth.register.errors.registerFailed')}
                </p>
              </div>
            </div>
          )}

          {/* Form */}
          <FormLoadingOverlay isLoading={isLoading} message={t('auth.register.loading')}>
            <form onSubmit={handleSubmit} className="space-y-2 sm:space-y-4 md:space-y-5" noValidate>
              {/* Name Fields */}
              <div className="space-y-2 sm:space-y-0 sm:grid sm:grid-cols-2 sm:gap-4">
                <div className="animate-slide-in-bottom" style={{ animationDelay: '0.1s' }}>
                  <AnimatedInput
                    type="text"
                    label={t('auth.register.firstNameLabel')}
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !isLoading) {
                        e.preventDefault();
                        handleSubmit(e as any);
                      }
                    }}
                    placeholder={t('auth.register.firstNamePlaceholder')}
                    error={errors.firstName}
                    animationType="aurora"
                    glowColor="ocean"
                    required
                  />
                </div>
                <div className="animate-slide-in-bottom" style={{ animationDelay: '0.15s' }}>
                  <AnimatedInput
                    type="text"
                    label={t('auth.register.lastNameLabel')}
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !isLoading) {
                        e.preventDefault();
                        handleSubmit(e as any);
                      }
                    }}
                    placeholder={t('auth.register.lastNamePlaceholder')}
                    error={errors.lastName}
                    animationType="aurora"
                    glowColor="ocean"
                    required
                  />
                </div>
              </div>

              <div className="animate-slide-in-bottom" style={{ animationDelay: '0.2s' }}>
                <AnimatedInput
                  type="email"
                  label={t('auth.register.emailLabel')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !isLoading) {
                      e.preventDefault();
                      handleSubmit(e as any);
                    }
                  }}
                  placeholder={t('auth.register.emailPlaceholder')}
                  error={errors.email}
                  animationType="aurora"
                  glowColor="ocean"
                  required
                />
              </div>

              <div className="animate-slide-in-bottom" style={{ animationDelay: '0.25s' }}>
                <AnimatedInput
                  type="tel"
                  label={t('auth.register.phoneLabel')}
                  value={phone}
                  onChange={(e) => {
                    const cleanValue = handlePhoneInput(e);
                    setPhone(cleanValue);
                  }}
                  onKeyDown={(e) => {
                    preventNonNumericInput(e);
                    if (e.key === 'Enter' && !isLoading) {
                      e.preventDefault();
                      handleSubmit(e as any);
                    }
                  }}
                  placeholder={t('auth.register.phonePlaceholder')}
                  error={errors.phone}
                  animationType="aurora"
                  glowColor="ocean"
                  maxLength={10}
                />
              </div>

              <div className="animate-slide-in-bottom" style={{ animationDelay: '0.3s' }}>
                <AnimatedInput
                  type="password"
                  label={t('auth.register.passwordLabel')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !isLoading) {
                      e.preventDefault();
                      handleSubmit(e as any);
                    }
                  }}
                  placeholder={t('auth.register.passwordPlaceholder')}
                  error={errors.password}
                  showPasswordToggle
                  animationType="aurora"
                  glowColor="ocean"
                  required
                />
              </div>

              <div className="animate-slide-in-bottom" style={{ animationDelay: '0.35s' }}>
                <AnimatedInput
                  type="password"
                  label={t('auth.register.confirmPasswordLabel')}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !isLoading) {
                      e.preventDefault();
                      handleSubmit(e as any);
                    }
                  }}
                  placeholder={t('auth.register.confirmPasswordPlaceholder')}
                  error={errors.confirmPassword}
                  showPasswordToggle
                  animationType="aurora"
                  glowColor="ocean"
                  required
                />
              </div>

              {/* Terms Agreement */}
              <div className="animate-slide-in-bottom mt-3 sm:mt-4" style={{ animationDelay: '0.4s' }}>
                <label className="flex items-start space-x-2 sm:space-x-3 p-3 sm:p-4 rounded-lg sm:rounded-xl bg-neutral-50/50 dark:bg-neutral-700/30 border border-neutral-200/50 dark:border-neutral-600/30 backdrop-blur-sm hover:shadow-lg transition-all duration-300">
                  <input
                    type="checkbox"
                    className="mt-1 h-3 w-3 sm:h-4 sm:w-4 text-blue-600 focus:ring-blue-500 border-neutral-300 dark:border-neutral-600 rounded transition-all duration-200 animate-bounce-in"
                    style={{ animationDelay: '0.5s' }}
                    required
                  />
                  <span className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    <span className="animate-fade-in-up" style={{ animationDelay: '0.6s' }}>{t('auth.register.terms.agree')}</span>{' '}
                    <Link
                      to="/terms"
                      className="text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 font-medium transition-colors underline decoration-2 underline-offset-2 hover-text-glow animate-slide-in-left"
                      style={{ animationDelay: '0.7s' }}
                    >
                      {t('auth.register.terms.service')}
                    </Link>{' '}
                    <span className="animate-fade-in-up" style={{ animationDelay: '0.8s' }}>{t('auth.register.terms.and')}</span>{' '}
                    <Link
                      to="/privacy-policy"
                      className="text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 font-medium transition-colors underline decoration-2 underline-offset-2 hover-text-glow animate-slide-in-right"
                      style={{ animationDelay: '0.9s' }}
                    >
                      {t('auth.register.terms.privacy')}
                    </Link>
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <div className="pt-2 sm:pt-4 animate-slide-in-bottom" style={{ animationDelay: '0.45s' }}>
                <EnhancedButton
                  type="submit"
                  variant="success"
                  size="lg"
                  fullWidth
                  gradient
                  loading={isLoading}
                  loadingText={t('auth.register.loading')}
                  disabled={isLoading}
                  leftIcon={
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                  }
                  className="shadow-lg shadow-blue-500/25 h-11 sm:h-12 text-sm sm:text-base"
                >
                  {t('auth.register.signUpButton')}
                </EnhancedButton>
              </div>
            </form>
          </FormLoadingOverlay>

          {/* Footer */}
          <div className="text-center mt-4 sm:mt-6 animate-slide-in-left" style={{ animationDelay: '0.5s' }}>
            <p className="text-neutral-600 dark:text-neutral-400 text-xs sm:text-sm">
              <span className="animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
                {t('auth.register.hasAccount')}
              </span>{' '}
              <Link
                to="/login"
                className="text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 font-semibold transition-all duration-200 hover:underline decoration-2 underline-offset-2 hover-text-glow animate-glow"
                style={{ animationDelay: '0.7s' }}
              >
                {t('auth.register.signInLink')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
