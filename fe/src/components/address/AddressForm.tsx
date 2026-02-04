import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import Input from '@/components/common/Input';
// import Select from '@/components/common/Select'; // Unused
import Textarea from '@/components/common/Textarea';
import Checkbox from '@/components/common/Checkbox';
import Button from '@/components/common/Button';
import { PremiumButton } from '@/components/common';
import LocationSelector from './LocationSelector';
import { Address, AddressFormData, VietnameseLocation } from '@/types/user.types';
import { handlePhoneInput, preventNonNumericInput } from '@/utils/phoneValidation';

interface AddressFormProps {
  address?: Address | null;
  onSubmit: (data: AddressFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  mode: 'create' | 'edit';
}

const AddressForm: React.FC<AddressFormProps> = ({
  address,
  onSubmit,
  onCancel,
  isLoading = false,
  mode,
}) => {
  const { t } = useTranslation();


  // Form state
  const [formData, setFormData] = useState<AddressFormData>({
    receiverName: address?.receiverName || '',
    phone: address?.phone || '',
    provinceId: address?.provinceId || null,
    wardId: address?.wardId || null,
    province: address?.province || '',
    ward: address?.ward || '',
    detailAddress: address?.detailAddress || '',
    addressLabel: address?.addressLabel || 'home',
    notes: address?.notes || '',
    isDefault: address?.isDefault || false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Update form data when address prop changes (important for edit mode)
  useEffect(() => {
    if (address) {
      setFormData({
        receiverName: address.receiverName || '',
        phone: address.phone || '',
        provinceId: address.provinceId || null,
        wardId: address.wardId || null,
        province: address.province || '',
        ward: address.ward || '',
        detailAddress: address.detailAddress || '',
        addressLabel: address.addressLabel || 'home',
        notes: address.notes || '',
        isDefault: address.isDefault || false,
      });
    }
  }, [address]);

  // Address label options - commented out as unused
  // const addressLabelOptions = [
  //   { value: 'home', label: t('profile.address.labels.home') },
  //   { value: 'office', label: t('profile.address.labels.office') },
  //   { value: 'other', label: t('profile.address.labels.other') },
  // ];

  // Handle input changes
  const handleInputChange = (
    field: keyof AddressFormData,
    value: string | boolean | number | null
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  // Handle location changes
  const handleProvinceChange = useCallback((
    provinceId: number | null,
    province: VietnameseLocation | null
  ) => {
    setFormData((prev) => ({
      ...prev,
      provinceId,
      province: province?.name || '',
      wardId: null,
      ward: '',
    }));
    
    if (errors.province) {
      setErrors((prev) => ({ ...prev, province: '' }));
    }
  }, [errors.province]);

  const handleWardChange = useCallback((
    wardId: number | null,
    ward: VietnameseLocation | null
  ) => {
    setFormData((prev) => ({
      ...prev,
      wardId,
      ward: ward?.name || '',
    }));
    
    if (errors.ward) {
      setErrors((prev) => ({ ...prev, ward: '' }));
    }
  }, [errors.ward]);

  // Form validation
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.receiverName.trim()) {
      newErrors.receiverName = t('profile.address.validation.receiverNameRequired');
    } else if (formData.receiverName.trim().length < 2) {
      newErrors.receiverName = t('profile.address.validation.receiverNameMin');
    } else if (formData.receiverName.trim().length > 50) {
      newErrors.receiverName = t('profile.address.validation.receiverNameMax');
    } else if (!/^[a-zA-ZÀ-ỹ\s]+$/.test(formData.receiverName.trim())) {
      newErrors.receiverName = t('profile.address.validation.receiverNameInvalid');
    }

    if (!formData.phone.trim()) {
      newErrors.phone = t('profile.address.validation.phoneRequired');
    } else {
      // Remove all non-digit characters for validation
      const phoneDigits = formData.phone.replace(/\D/g, '');
      
      if (phoneDigits.length < 10) {
        newErrors.phone = t('profile.address.validation.phoneMin');
      } else if (phoneDigits.length > 11) {
        newErrors.phone = t('profile.address.validation.phoneMax');
      } else if (!/^(0[3|5|7|8|9])[0-9]{8}$|^(84[3|5|7|8|9])[0-9]{8}$/.test(phoneDigits)) {
        newErrors.phone = t('profile.address.validation.phoneInvalid');
      }
    }

    if (!formData.provinceId) {
      newErrors.province = t('profile.address.validation.provinceRequired');
    }

    if (!formData.wardId) {
      newErrors.ward = t('profile.address.validation.wardRequired');
    }

    if (!formData.detailAddress.trim()) {
      newErrors.detailAddress = t('profile.address.validation.detailAddressRequired');
    } else if (formData.detailAddress.trim().length < 5) {
      newErrors.detailAddress = t('profile.address.validation.detailAddressMin');
    } else if (formData.detailAddress.trim().length > 200) {
      newErrors.detailAddress = t('profile.address.validation.detailAddressMax');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const isValid = validateForm();
    
    if (!isValid) {
      // Scroll to first error
      const firstError = document.querySelector('[data-error="true"]');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    onSubmit(formData);
  };

  return (
    <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-6">
      <h2 className="text-xl font-semibold text-neutral-800 dark:text-neutral-100 mb-6">
        {mode === 'create' ? t('profile.address.form.createTitle') : t('profile.address.form.editTitle')}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Receiver Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label={t('profile.address.form.receiverName')}
            value={formData.receiverName}
            onChange={(e) => handleInputChange('receiverName', e.target.value)}
            error={errors.receiverName}
            placeholder={t('profile.address.form.receiverNamePlaceholder')}
            data-error={!!errors.receiverName}
            disabled={isLoading}
          />

          <Input
            label={t('profile.address.form.phone')}
            type="tel"
            value={formData.phone}
            onChange={(e) => {
              const cleanValue = handlePhoneInput(e);
              handleInputChange('phone', cleanValue);
            }}
            onKeyDown={preventNonNumericInput}
            error={errors.phone}
            placeholder={t('profile.address.form.phonePlaceholder')}
            data-error={!!errors.phone}
            disabled={isLoading}
            maxLength={10}
          />
        </div>

        {/* Location Selector with Address Label */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
            {t('profile.address.form.address')}
          </label>
          <LocationSelector
            provinceId={formData.provinceId}
            wardId={formData.wardId}
            onProvinceChange={handleProvinceChange}
            onWardChange={handleWardChange}
            addressLabel={formData.addressLabel}
            onAddressLabelChange={(label) => handleInputChange('addressLabel', label)}
            showAddressLabel={true}
            errors={{
              province: errors.province,
              ward: errors.ward,
            }}
            disabled={isLoading}
          />
        </div>

        {/* Detail Address */}
        <Input
          label={t('profile.address.form.detailAddress')}
          value={formData.detailAddress}
          onChange={(e) => handleInputChange('detailAddress', e.target.value)}
          error={errors.detailAddress}
          placeholder={t('profile.address.form.detailAddressPlaceholder')}
          data-error={!!errors.detailAddress}
          disabled={isLoading}
        />

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
            {t('profile.address.form.notes')}
          </label>
          <Textarea
            value={formData.notes}
            onChange={(e) => handleInputChange('notes', e.target.value)}
            placeholder={t('profile.address.form.notesPlaceholder')}
            rows={3}
            disabled={isLoading}
          />
        </div>

        {/* Default Address Checkbox */}
        <Checkbox
          checked={formData.isDefault}
          onChange={(e) => handleInputChange('isDefault', e.target.checked)}
          label={t('profile.address.form.setAsDefault')}
          disabled={isLoading}
        />

        {/* Form Actions */}
        <div className="flex justify-end space-x-4 pt-6 border-t border-neutral-200 dark:border-neutral-700">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            {t('profile.address.form.cancel')}
          </Button>

          <PremiumButton
            variant="primary"
            htmlType="submit"
            iconType="check"
            isProcessing={isLoading}
            processingText={t('profile.address.form.saving')}
            disabled={isLoading}
          >
            {mode === 'create' ? t('profile.address.form.create') : t('profile.address.form.update')}
          </PremiumButton>
        </div>
      </form>
    </div>
  );
};

export default AddressForm;