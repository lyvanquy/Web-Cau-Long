import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Select from '@/components/common/Select';
import { VietnameseLocation } from '@/types/user.types';
import {
  useGetProvincesQuery,
  useGetWardsByProvinceQuery,
} from '@/services/locationApi';
import { skipToken } from '@reduxjs/toolkit/query';

interface LocationSelectorProps {
  provinceId: number | null;
  wardId: number | null;
  onProvinceChange: (provinceId: number | null, province: VietnameseLocation | null) => void;
  onWardChange: (wardId: number | null, ward: VietnameseLocation | null) => void;
  errors?: {
    province?: string;
    ward?: string;
  };
  disabled?: boolean;
  required?: boolean;
  // New props for address label
  addressLabel?: 'home' | 'office' | 'other';
  onAddressLabelChange?: (label: 'home' | 'office' | 'other') => void;
  showAddressLabel?: boolean;
}

const LocationSelector: React.FC<LocationSelectorProps> = ({
  provinceId,
  wardId,
  onProvinceChange,
  onWardChange,
  errors = {},
  disabled = false,
  required = true,
  addressLabel = 'home',
  onAddressLabelChange,
  showAddressLabel = false,
}) => {
  const { t } = useTranslation();
  // Fetch provinces
  const {
    data: provinces = [],
    isLoading: provincesLoading,
    error: provincesError,
  } = useGetProvincesQuery();

  // Fetch wards when province is selected
  const {
    data: wards = [],
    isLoading: wardsLoading,
    error: wardsError,
  } = useGetWardsByProvinceQuery(provinceId ?? skipToken);

  // Reset ward when province changes
  useEffect(() => {
    if (provinceId === null) {
      onWardChange(null, null);
    }
  }, [provinceId, onWardChange]);

  // Transform locations to select options
  const provinceOptions = provinces.map((province) => ({
    value: province.id.toString(),
    label: province.name,
  }));

  const wardOptions = wards.map((ward) => ({
    value: ward.id.toString(),
    label: ward.name,
  }));

  const handleProvinceChange = (value: string) => {
    const selectedId = value ? parseInt(value) : null;
    const selectedProvince = provinces.find((p) => p.id === selectedId) || null;
    onProvinceChange(selectedId, selectedProvince);
  };


  const handleWardChange = (value: string) => {
    const selectedId = value ? parseInt(value) : null;
    const selectedWard = wards.find((w) => w.id === selectedId) || null;
    onWardChange(selectedId, selectedWard);
  };

  const handleAddressLabelChange = (value: string) => {
    if (onAddressLabelChange) {
      onAddressLabelChange(value as 'home' | 'office' | 'other');
    }
  };

  // Address label options
  const addressLabelOptions = [
    { value: 'home', label: t('profile.address.labels.home') },
    { value: 'office', label: t('profile.address.labels.office') },
    { value: 'other', label: t('profile.address.labels.other') },
  ];

  if (provincesError) {
    return (
      <div className="text-red-600 dark:text-red-400 text-sm">
        {t('profile.address.messages.loadError')}
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 gap-4 ${showAddressLabel ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
      {/* Province Selector */}
      <Select
        label={t('profile.address.form.province')}
        value={provinceId?.toString() || ''}
        onChange={handleProvinceChange}
        options={[
          { value: '', label: t('profile.address.form.provincePlaceholder') },
          ...provinceOptions,
        ]}
        error={errors.province}
        disabled={disabled || provincesLoading}
        required={required}
        loading={provincesLoading}
      />

      {/* Ward Selector */}
      <Select
        label={t('profile.address.form.ward')}
        value={wardId?.toString() || ''}
        onChange={handleWardChange}
        options={[
          { value: '', label: provinceId ? t('profile.address.form.wardPlaceholder') : t('profile.address.form.selectProvinceFirst') },
          ...wardOptions,
        ]}
        error={errors.ward}
        disabled={disabled || !provinceId || wardsLoading}
        required={required}
        loading={wardsLoading}
      />

      {/* Address Label Selector - Only show when showAddressLabel is true */}
      {showAddressLabel && (
        <Select
          label={t('profile.address.form.addressLabel')}
          value={addressLabel}
          onChange={handleAddressLabelChange}
          options={addressLabelOptions}
          disabled={disabled}
        />
      )}

      {/* Loading states */}
      {(provincesLoading || wardsLoading) && (
        <div className={`text-sm text-neutral-500 dark:text-neutral-400 ${showAddressLabel ? 'md:col-span-3' : 'md:col-span-2'}`}>
          {t('profile.address.messages.loading')}
        </div>
      )}

      {/* Error states */}
      {wardsError && (
        <div className={`text-red-600 dark:text-red-400 text-sm ${showAddressLabel ? 'md:col-span-3' : 'md:col-span-2'}`}>
          {t('profile.address.messages.error')}
        </div>
      )}
    </div>
  );
};

export default LocationSelector;