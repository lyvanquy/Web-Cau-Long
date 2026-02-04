import React from 'react';
import { useTranslation } from 'react-i18next';
import { Address } from '@/types/user.types';
import Button from '@/components/common/Button';
import { PremiumButton } from '@/components/common';

interface AddressCardProps {
  address: Address;
  onEdit: (address: Address) => void;
  onDelete: (addressId: string) => void;
  onSetDefault: (addressId: string) => void;
  isSetDefaultLoading?: boolean;
  isDeleteLoading?: boolean;
}

const AddressCard: React.FC<AddressCardProps> = ({
  address,
  onEdit,
  onDelete,
  onSetDefault,
  isSetDefaultLoading = false,
  isDeleteLoading = false,
}) => {
  const { t } = useTranslation();
  // Get address label display
  const getAddressLabelDisplay = (label: string) => {
    switch (label) {
      case 'home':
        return t('profile.address.labels.home');
      case 'office':
        return t('profile.address.labels.office');
      case 'other':
        return t('profile.address.labels.other');
      default:
        return t('profile.address.labels.other');
    }
  };

  // Format full address (Updated: No district)
  const formatFullAddress = () => {
    const parts = [];
    
    if (address.detailAddress) parts.push(address.detailAddress);
    if (address.ward) parts.push(address.ward);
    if (address.province) parts.push(address.province);
    
    return parts.join(', ');
  };

  return (
    <div className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg p-4 space-y-3">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
            {getAddressLabelDisplay(address.addressLabel)}
          </span>
          {address.isDefault && (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400">
              {t('profile.address.default')}
            </span>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="small"
            onClick={() => onEdit(address)}
            className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
          >
            {t('profile.address.edit')}
          </Button>
          
          <Button
            variant="ghost"
            size="small"
            onClick={() => onDelete(address.id)}
            disabled={isDeleteLoading}
            className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
          >
            {isDeleteLoading ? t('profile.address.deleting') : t('profile.address.delete')}
          </Button>
        </div>
      </div>

      {/* Receiver Info */}
      <div>
        <div className="font-medium text-neutral-800 dark:text-neutral-100">
          {address.receiverName}
        </div>
        <div className="text-sm text-neutral-600 dark:text-neutral-400">
          {address.phone}
        </div>
      </div>

      {/* Address */}
      <div className="text-sm text-neutral-700 dark:text-neutral-300">
        {formatFullAddress()}
      </div>

      {/* Notes */}
      {address.notes && (
        <div className="text-sm text-neutral-500 dark:text-neutral-400 italic">
          {t('profile.address.form.notes')}: {address.notes}
        </div>
      )}

      {/* Set Default Button */}
      {!address.isDefault && (
        <div className="pt-2 border-t border-neutral-200 dark:border-neutral-700">
          <PremiumButton
            variant="outline"
            size="small"
            onClick={() => onSetDefault(address.id)}
            isProcessing={isSetDefaultLoading}
            processingText={t('profile.address.updating')}
            disabled={isSetDefaultLoading}
            className="text-xs"
          >
            {t('profile.address.setDefault')}
          </PremiumButton>
        </div>
      )}
    </div>
  );
};

export default AddressCard;