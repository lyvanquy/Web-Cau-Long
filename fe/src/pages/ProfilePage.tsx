import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import Button from '@/components/common/Button';
import { PremiumButton } from '@/components/common';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import { RootState } from '@/store';
import { updateUser } from '@/features/auth/authSlice';
import { addNotification } from '@/features/ui/uiSlice';
import {
  useUpdateProfileMutation,
  useChangePasswordMutation,
} from '@/services/userApi';
import { useGetCurrentUserQuery } from '@/services/authApi';
import AddressManagement from '@/components/address/AddressManagement';
import AvatarUpload from '@/components/user/AvatarUpload';
import { validatePhoneNumber, handlePhoneInput, preventNonNumericInput } from '@/utils/phoneValidation';

const ProfilePage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();

  // Tab state
  const [activeTab, setActiveTab] = useState<'profile' | 'addresses'>('profile');
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isEditing, setIsEditing] = useState(false);

  // API hooks - Start with basic query
  const { data: currentUser, isLoading: isLoadingUser, refetch: refetchCurrentUser } =
    useGetCurrentUserQuery();
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
  const [changePassword, { isLoading: isChangingPassword }] =
    useChangePasswordMutation();

  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    gender: user?.gender || '',
    dateOfBirth: user?.dateOfBirth || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Check if user logged in via social media
  const isLocalUser = currentUser?.provider === 'local' || !currentUser?.provider;
  const isFacebookUser = currentUser?.provider === 'facebook';
  const isTemporaryEmail = currentUser?.email?.includes('@temporary.com');

  // Setup polling for users with unverified email
  const shouldPoll = currentUser && !currentUser.isEmailVerified && !isTemporaryEmail;
  
  // Separate polling query to avoid interfering with main query
  useGetCurrentUserQuery(undefined, {
    pollingInterval: shouldPoll ? 10000 : 0,
    skip: !shouldPoll, // Only poll when needed
  });

  // Update form data when user data is loaded
  useEffect(() => {
    if (currentUser) {
      
      setFormData((prevData) => ({
        ...prevData,
        firstName: currentUser.firstName || '',
        lastName: currentUser.lastName || '',
        email: currentUser.provider === 'facebook' && currentUser.email?.includes('@temporary.com') 
          ? '' // Leave email blank for Facebook users with temporary email
          : currentUser.email || '', // Show real email for local users or Facebook users with real email
        phone: currentUser.phone || '',
        gender: currentUser.gender || '',
        dateOfBirth: currentUser.dateOfBirth || '',
      }));
    }
  }, [currentUser]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Real-time validation cho từng field
    const newErrors = { ...errors };

    switch (name) {
      case 'firstName':
        if (!value.trim()) {
          newErrors.firstName = 'Tên không được để trống';
        } else if (value.trim().length < 2) {
          newErrors.firstName = 'Tên phải có ít nhất 2 ký tự';
        } else if (value.trim().length > 50) {
          newErrors.firstName = 'Tên không được quá 50 ký tự';
        } else if (!/^[a-zA-ZÀ-ỹ\s]*$/.test(value.trim())) {
          newErrors.firstName = 'Tên chỉ được chứa chữ cái và khoảng trắng';
        } else {
          delete newErrors.firstName;
        }
        break;

      case 'lastName':
        if (!value.trim()) {
          newErrors.lastName = 'Họ không được để trống';
        } else if (value.trim().length < 2) {
          newErrors.lastName = 'Họ phải có ít nhất 2 ký tự';
        } else if (value.trim().length > 50) {
          newErrors.lastName = 'Họ không được quá 50 ký tự';
        } else if (!/^[a-zA-ZÀ-ỹ\s]*$/.test(value.trim())) {
          newErrors.lastName = 'Họ chỉ được chứa chữ cái và khoảng trắng';
        } else {
          delete newErrors.lastName;
        }
        break;

      case 'email':
        if (value && !/\S+@\S+\.\S+/.test(value)) {
          newErrors.email = 'Email không hợp lệ';
        } else if (value && value.length > 255) {
          newErrors.email = 'Email không được quá 255 ký tự';
        } else if (value && value.includes('..')) {
          newErrors.email = 'Email không được chứa hai dấu chấm liên tiếp';
        } else if (!value && isLocalUser) {
          newErrors.email = 'Email là bắt buộc';
        } else {
          delete newErrors.email;
        }
        break;

      case 'newPassword':
        if (value) {
          if (value.length < 8) {
            newErrors.newPassword = 'Mật khẩu mới phải có ít nhất 8 ký tự';
          } else if (value.length > 50) {
            newErrors.newPassword = 'Mật khẩu mới không được quá 50 ký tự';
          } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]*$/.test(value)) {
            newErrors.newPassword = 'Mật khẩu phải chứa: chữ hoa, chữ thường, số và ký tự đặc biệt';
          } else {
            delete newErrors.newPassword;
          }

          // Kiểm tra confirm password nếu đã nhập
          if (formData.confirmPassword && value !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
          } else if (formData.confirmPassword && value === formData.confirmPassword) {
            delete newErrors.confirmPassword;
          }
        } else {
          delete newErrors.newPassword;
        }
        break;

      case 'confirmPassword':
        if (value && value !== formData.newPassword) {
          newErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
        } else {
          delete newErrors.confirmPassword;
        }
        break;

      default:
        // Clear error when field is edited
        if (errors[name]) {
          delete newErrors[name];
        }
    }

    setErrors(newErrors);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Tên validation - bắt buộc và định dạng
    if (!formData.firstName || !formData.firstName.trim()) {
      newErrors.firstName = 'Tên không được để trống';
    } else if (formData.firstName.trim().length < 2) {
      newErrors.firstName = 'Tên phải có ít nhất 2 ký tự';
    } else if (formData.firstName.trim().length > 50) {
      newErrors.firstName = 'Tên không được quá 50 ký tự';
    } else if (!/^[a-zA-ZÀ-ỹ\s]+$/.test(formData.firstName.trim())) {
      newErrors.firstName = 'Tên chỉ được chứa chữ cái và khoảng trắng';
    }

    // Họ validation - bắt buộc và định dạng
    if (!formData.lastName || !formData.lastName.trim()) {
      newErrors.lastName = 'Họ không được để trống';
    } else if (formData.lastName.trim().length < 2) {
      newErrors.lastName = 'Họ phải có ít nhất 2 ký tự';
    } else if (formData.lastName.trim().length > 50) {
      newErrors.lastName = 'Họ không được quá 50 ký tự';
    } else if (!/^[a-zA-ZÀ-ỹ\s]+$/.test(formData.lastName.trim())) {
      newErrors.lastName = 'Họ chỉ được chứa chữ cái và khoảng trắng';
    }

    // Email validation - mạnh hơn
    if (!formData.email && isLocalUser) {
      newErrors.email = 'Email là bắt buộc';
    } else if (formData.email) {
      if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = 'Email không hợp lệ';
      } else if (formData.email.length > 255) {
        newErrors.email = 'Email không được quá 255 ký tự';
      } else if (formData.email.includes('..')) {
        newErrors.email = 'Email không được chứa hai dấu chấm liên tiếp';
      }
    }

    // Phone validation - bắt ràng buộc mạnh hơn
    const phoneValidation = validatePhoneNumber(formData.phone, false);
    if (!phoneValidation.isValid && formData.phone.trim()) {
      newErrors.phone = phoneValidation.error || 'Số điện thoại không hợp lệ';
    }

    // Giới tính validation (tùy chọn nhưng nếu chọn phải hợp lệ)
    if (formData.gender && !['male', 'female', 'other'].includes(formData.gender)) {
      newErrors.gender = 'Giới tính không hợp lệ';
    }

    // Ngày sinh validation
    if (formData.dateOfBirth) {
      const birthDate = new Date(formData.dateOfBirth);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      
      if (birthDate >= today) {
        newErrors.dateOfBirth = 'Ngày sinh không thể là ngày hôm nay hoặc trong tương lai';
      } else if (age < 10) {
        newErrors.dateOfBirth = 'Tuổi phải từ 10 trở lên';
      } else if (age > 120) {
        newErrors.dateOfBirth = 'Ngày sinh không hợp lệ (quá 120 tuổi)';
      }
    }

    // Password validation - cập nhật theo quy tắc mới
    if (
      isLocalUser &&
      (formData.currentPassword ||
      formData.newPassword ||
      formData.confirmPassword)
    ) {
      if (!formData.currentPassword) {
        newErrors.currentPassword = 'Mật khẩu hiện tại là bắt buộc';
      }

      if (!formData.newPassword) {
        newErrors.newPassword = 'Mật khẩu mới là bắt buộc';
      } else if (formData.newPassword.length < 8) {
        newErrors.newPassword = 'Mật khẩu mới phải có ít nhất 8 ký tự';
      } else if (formData.newPassword.length > 50) {
        newErrors.newPassword = 'Mật khẩu mới không được quá 50 ký tự';
      } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(formData.newPassword)) {
        newErrors.newPassword = 'Mật khẩu mới phải chứa: ít nhất 1 chữ hoa, 1 chữ thường, 1 số và 1 ký tự đặc biệt (@$!%*?&)';
      }

      if (!formData.confirmPassword) {
        newErrors.confirmPassword = 'Xác nhận mật khẩu là bắt buộc';
      } else if (formData.newPassword !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      // Update profile information
      const profileData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        gender: formData.gender,
        dateOfBirth: formData.dateOfBirth,
      };

      // Add email if it's provided and different (for both Facebook and local users)
      if (formData.email && formData.email !== currentUser?.email) {
        (profileData as any).email = formData.email;
      }

      const response = await updateProfile(profileData).unwrap();

      // Update user in Redux store
      dispatch(
        updateUser({
          firstName: response.data.firstName,
          lastName: response.data.lastName,
          phone: response.data.phone,
          gender: response.data.gender,
          dateOfBirth: response.data.dateOfBirth,
          avatar: response.data.avatar,
          email: response.data.email,
        })
      );


      // Change password if provided
      if (formData.currentPassword && formData.newPassword) {
        await changePassword({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
          confirmPassword: formData.confirmPassword,
        }).unwrap();

        dispatch(
          addNotification({
            type: 'success',
            message: t('profile.messages.passwordChanged'),
            duration: 3000,
          })
        );
      }

      // Show appropriate success message
      if (response.message) {
        // Email verification message takes priority
        dispatch(
          addNotification({
            type: 'info',
            message: response.message,
            duration: 8000,
          })
        );
      } else {
        // Standard profile update message
        dispatch(
          addNotification({
            type: 'success',
            message: t('profile.messages.profileUpdated'),
            duration: 3000,
          })
        );
      }

      setIsEditing(false);

      // Clear password fields
      setFormData((prev) => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      }));
    } catch (error: any) {

      dispatch(
        addNotification({
          type: 'error',
          message: error.data?.message || t('profile.messages.updateFailed'),
          duration: 5000,
        })
      );
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-neutral-800 dark:text-neutral-100 mb-8">
          {t('profile.pageTitle')}
        </h1>

        {/* Tab Navigation */}
        <div className="mb-8">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'profile'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300'
              }`}
            >
              {t('profile.personalInfo.title')}
            </button>
            <button
              onClick={() => setActiveTab('addresses')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'addresses'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300'
              }`}
            >
              {t('profile.address.title')}
            </button>
          </nav>
        </div>

        {isLoadingUser ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <>
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-6 mb-8">
              {/* Header with Edit Button */}
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-neutral-800 dark:text-neutral-100">
                    {t('profile.personalInfo.title')}
                  </h2>
                  {/* Account Type Badge */}
                  <div className="flex items-center gap-2 mt-2">
                    {isFacebookUser && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-medium rounded-full">
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                        </svg>
                        Đăng nhập bằng Facebook
                      </span>
                    )}
                    {isTemporaryEmail && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-xs font-medium rounded-full">
                        ⚠️ Cần cập nhật email
                      </span>
                    )}
                    {!isTemporaryEmail && !currentUser?.isEmailVerified && currentUser?.email && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 text-xs font-medium rounded-full">
                        📧 Chờ xác thực email
                      </span>
                    )}
                    {!isTemporaryEmail && currentUser?.isEmailVerified && currentUser?.email && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium rounded-full">
                        ✅ Email đã xác thực
                      </span>
                    )}
                  </div>
                </div>

                {!isEditing && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                    className="text-md font-semibold text-neutral-800 dark:text-neutral-100"
                  >
                    {t('profile.personalInfo.editButton')}
                  </Button>
                )}
              </div>

              {/* Main Content - Horizontal Layout */}
              <div className="flex flex-col lg:flex-row gap-8">
                {/* Left Side - Form Content */}
                <div className="flex-1">

              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <Input
                    label={t('profile.form.firstName')}
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    error={errors.firstName}
                    disabled={!isEditing || isUpdating}
                    required
                  />

                  <Input
                    label={t('profile.form.lastName')}
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    error={errors.lastName}
                    disabled={!isEditing || isUpdating}
                    required
                  />

                  <div>
                    <Input
                      label={isFacebookUser ? "Email (tùy chọn)" : "Email"}
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      error={errors.email}
                      disabled={!isEditing || isUpdating} // All users can change email when editing
                      required={isLocalUser} // Only required for local users
                      placeholder={isFacebookUser ? "Nhập email để nhận thông báo (không bắt buộc)" : undefined}
                    />
                    {isFacebookUser && isTemporaryEmail && (
                      <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                        📧 Nhập Email để nhận thông báo đơn hàng
                      </p>
                    )}
                    {!isTemporaryEmail && !currentUser?.isEmailVerified && currentUser?.email && (
                      <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                        ⏳ Email đang chờ xác thực. Kiểm tra hộp thư để xác nhận
                      </p>
                    )}
                    {isLocalUser && currentUser?.isEmailVerified && (
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                        💡 Có thể thay đổi email. Email mới sẽ cần được xác thực lại
                      </p>
                    )}
                  </div>

                  <Input
                    label={t('profile.form.phone')}
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => {
                      const cleanValue = handlePhoneInput(e);
                      handleChange({ target: { name: 'phone', value: cleanValue } } as React.ChangeEvent<HTMLInputElement>);
                    }}
                    onKeyDown={preventNonNumericInput}
                    error={errors.phone}
                    disabled={!isEditing || isUpdating}
                    maxLength={10}
                    placeholder="Nhập số điện thoại (10 số)"
                  />

                  <Select
                    label="Giới tính"
                    options={[
                      { value: '', label: 'Chọn giới tính' },
                      { value: 'male', label: '👨 Nam' },
                      { value: 'female', label: '👩 Nữ' },
                      { value: 'other', label: '⚧️ Khác' },
                    ]}
                    value={formData.gender}
                    onChange={(value) => {
                      const event = { target: { name: 'gender', value } } as React.ChangeEvent<HTMLInputElement>;
                      handleChange(event);
                    }}
                    placeholder="Chọn giới tính của bạn"
                    disabled={!isEditing || isUpdating}
                    error={errors.gender}
                  />

                  <div className="relative">
                    <Input
                      label="📅 Ngày sinh"
                      type="date"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      disabled={!isEditing || isUpdating}
                      error={errors.dateOfBirth}
                      max={new Date().toISOString().split('T')[0]}
                      className="[&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-60 hover:[&::-webkit-calendar-picker-indicator]:opacity-100"
                    />
                  </div>
                </div>

                {/* Password Section - Only for local users */}
                {isEditing && isLocalUser && (
                  <>
                    <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-100 mb-4 mt-8">
                      {t('profile.form.changePassword')}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <Input
                        label={t('profile.form.currentPassword')}
                        type="password"
                        name="currentPassword"
                        value={formData.currentPassword}
                        onChange={handleChange}
                        error={errors.currentPassword}
                        placeholder={t('profile.form.passwordPlaceholder')}
                      />

                      <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input
                          label={t('profile.form.newPassword')}
                          type="password"
                          name="newPassword"
                          value={formData.newPassword}
                          onChange={handleChange}
                          error={errors.newPassword}
                          placeholder={t('profile.form.passwordPlaceholder')}
                        />

                        <Input
                          label={t('profile.form.confirmPassword')}
                          type="password"
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          error={errors.confirmPassword}
                          placeholder={t('profile.form.passwordPlaceholder')}
                        />
                      </div>
                    </div>
                  </>
                )}


                {/* Facebook User Information Section */}
                {isFacebookUser && (
                  <>
                    <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-100 mb-4 mt-8">
                      Thông tin Facebook
                    </h3>
                    
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6 mb-6">
                      <div className="flex items-center gap-4">
                        {/* Facebook Avatar */}
                        <div className="flex-shrink-0">
                          <div className="w-16 h-16 rounded-full bg-blue-200 dark:bg-blue-700 flex items-center justify-center overflow-hidden border-2 border-blue-300 dark:border-blue-600">
                            {currentUser?.socialProviders?.facebook?.picture ? (
                              <img 
                                src={currentUser.socialProviders.facebook.picture}
                                alt={`Avatar của ${currentUser.socialProviders.facebook.name || 'Facebook User'}`}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  // If Facebook image fails to load, show fallback
                                  console.error('Failed to load Facebook avatar:', currentUser.socialProviders.facebook.picture);
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                  // Show the fallback div
                                  const parent = target.parentElement;
                                  if (parent) {
                                    const fallback = parent.querySelector('.facebook-avatar-fallback');
                                    if (fallback) {
                                      (fallback as HTMLElement).style.display = 'flex';
                                    }
                                  }
                                }}
                              />
                            ) : null}
                            
                            {/* Fallback content */}
                            <div 
                              className={`facebook-avatar-fallback w-full h-full flex items-center justify-center ${currentUser?.socialProviders?.facebook?.picture ? 'hidden' : ''}`}
                              style={{ display: currentUser?.socialProviders?.facebook?.picture ? 'none' : 'flex' }}
                            >
                              <div className="text-center">
                                <svg className="w-6 h-6 text-blue-600 dark:text-blue-300 mx-auto mb-1" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                                </svg>
                                <div className="text-xs text-blue-600 dark:text-blue-300 font-medium leading-tight">
                                  Facebook<br />Avatar
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Facebook Info */}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                            </svg>
                            <span className="font-medium text-blue-700 dark:text-blue-400">
                              Đã liên kết với Facebook
                            </span>
                          </div>
                          
                          <div className="space-y-1 text-sm">
                            <p className="text-neutral-600 dark:text-neutral-400">
                              <span className="font-medium">Tên Facebook:</span> {currentUser?.socialProviders?.facebook?.name || 'Không có thông tin'}
                            </p>
                            <p className="text-neutral-600 dark:text-neutral-400">
                              <span className="font-medium">Facebook ID:</span> {currentUser?.facebookId || 'Không có thông tin'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Avatar Info */}
                      <div className="mt-4 pt-4 border-t border-blue-200 dark:border-blue-700">
                        <div className="flex items-start gap-2 mb-3">
                          <svg className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
                          </svg>
                          <div className="text-sm text-amber-600 dark:text-amber-300">
                            <p className="font-medium mb-1">Về ảnh đại diện:</p>
                            <p>
                              Facebook không cho phép ứng dụng bên thứ 3 truy cập ảnh profile của bạn. 
                              Để có ảnh đại diện, vui lòng <strong>upload ảnh ở bên phải</strong> ↗️
                            </p>
                          </div>
                        </div>
                        
                        {/* Security Info */}
                        <div className="flex items-start gap-2">
                          <svg className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
                          </svg>
                          <div className="text-sm text-blue-600 dark:text-blue-300">
                            <p className="font-medium mb-1">Quản lý mật khẩu:</p>
                            <p>
                              Bạn đã đăng nhập bằng Facebook. Để thay đổi mật khẩu hoặc cài đặt bảo mật, 
                              vui lòng truy cập{' '}
                              <a 
                                href="https://www.facebook.com/settings?tab=security" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="underline hover:no-underline font-medium"
                              >
                                cài đặt bảo mật Facebook
                              </a>
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                  </>
                )}

                {isEditing && (
                  <div className="flex justify-end space-x-4 mt-8">
                    <PremiumButton
                      variant="ghost"
                      size="large"
                      onClick={() => {
                        setIsEditing(false);
                        setFormData({
                          firstName:
                            currentUser?.firstName || user?.firstName || '',
                          lastName:
                            currentUser?.lastName || user?.lastName || '',
                          email: currentUser?.provider === 'facebook' && currentUser?.email?.includes('@temporary.com') 
                            ? '' // Leave email blank for Facebook users with temporary email
                            : currentUser?.email || user?.email || '',
                          phone: currentUser?.phone || user?.phone || '',
                          gender: currentUser?.gender || user?.gender || '',
                          dateOfBirth: currentUser?.dateOfBirth || user?.dateOfBirth || '',
                          currentPassword: '',
                          newPassword: '',
                          confirmPassword: '',
                        });
                        setErrors({});
                      }}
                      className="mr-4"
                    >
                      {t('profile.buttons.cancel')}
                    </PremiumButton>

                    <PremiumButton
                      variant="success"
                      size="large"
                      iconType="check"
                      isProcessing={isUpdating || isChangingPassword}
                      processingText={t('profile.buttons.saving')}
                      onClick={handleSubmit}
                    >
                      {t('profile.buttons.saveChanges')}
                    </PremiumButton>
                  </div>
                )}
              </form>
                </div>

                {/* Right Side - Avatar Section */}
                <div className="lg:w-80 flex-shrink-0">
                  <div className="sticky top-6">
                    <div className="bg-neutral-50 dark:bg-neutral-700/50 rounded-lg p-6 text-center">
                      <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-100 mb-4">
                        Ảnh đại diện
                      </h3>
                      <AvatarUpload
                        currentAvatar={currentUser?.avatar}
                        firstName={currentUser?.firstName}
                        lastName={currentUser?.lastName}
                        facebookAvatar={currentUser?.socialProviders?.facebook?.picture}
                        onAvatarUpdate={async (newAvatarUrl) => {
                          // Update current user data in Redux immediately
                          dispatch(updateUser({ avatar: newAvatarUrl }));
                          // Refetch current user data to sync with server
                          await refetchCurrentUser();
                        }}
                        size="xl"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            )}

            {/* Addresses Tab */}
            {activeTab === 'addresses' && <AddressManagement />}
          </>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
