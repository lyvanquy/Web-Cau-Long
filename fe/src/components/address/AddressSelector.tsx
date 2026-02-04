import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { skipToken } from '@reduxjs/toolkit/query';
import { RootState } from '@/store';
import { useGetAddressesQuery } from '@/services/userApi';
import { Address } from '@/types/user.types';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
// import AddressCard from './AddressCard'; // Unused

interface AddressSelectorProps {
  selectedAddressId?: string | null;
  onAddressSelect: (address: Address) => void;
  onAddNewAddress: () => void;
  disabled?: boolean;
}

const AddressSelector: React.FC<AddressSelectorProps> = ({
  selectedAddressId,
  onAddressSelect,
  onAddNewAddress,
  disabled = false,
}) => {
  const { t } = useTranslation();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [showModal, setShowModal] = useState(false);

  // Fetch addresses
  const {
    data: addresses = [],
    isLoading,
    error,
  } = useGetAddressesQuery(isAuthenticated ? undefined : skipToken);

  // Find selected address
  const selectedAddress = addresses.find(addr => addr.id === selectedAddressId);
  const defaultAddress = addresses.find(addr => addr.isDefault);

  // Display address (selected or default)
  const displayAddress = selectedAddress || defaultAddress;

  // Format address for display (Updated: No district)
  const formatAddressDisplay = (address: Address) => {
    const parts = [];
    if (address.detailAddress) parts.push(address.detailAddress);
    if (address.ward) parts.push(address.ward);
    if (address.province) parts.push(address.province);
    return parts.join(', ');
  };

  const getAddressLabelDisplay = (label: string) => {
    switch (label) {
      case 'home': return t('profile.address.labels.home');
      case 'office': return t('profile.address.labels.office');
      case 'other': return t('profile.address.labels.other');
      default: return t('profile.address.labels.other');
    }
  };

  const handleAddressSelect = (address: Address) => {
    onAddressSelect(address);
    setShowModal(false);
  };

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-1/4 mb-2"></div>
        <div className="h-20 bg-neutral-200 dark:bg-neutral-700 rounded"></div>
      </div>
    );
  }

  if (error || addresses.length === 0) {
    return (
      <div className="border border-neutral-200 dark:border-neutral-700 rounded-lg p-4">
        <h3 className="font-medium text-neutral-800 dark:text-neutral-100 mb-2">
          {t('profile.address.title')}
        </h3>
        <div className="text-neutral-600 dark:text-neutral-400 text-sm mb-3">
          {error ? t('profile.address.messages.loadError') : t('profile.address.messages.noAddresses')}
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={onAddNewAddress}
          disabled={disabled}
        >
          {t('profile.address.actions.addNew')}
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="border border-neutral-200 dark:border-neutral-700 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium text-neutral-800 dark:text-neutral-100">
            {t('profile.address.title')}
          </h3>
          {displayAddress && (
            <div className="flex items-center space-x-2">
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                {getAddressLabelDisplay(displayAddress.addressLabel)}
              </span>
              {displayAddress.isDefault && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400">
                  {t('profile.address.labels.default')}
                </span>
              )}
            </div>
          )}
        </div>

        {displayAddress ? (
          <div className="space-y-2">
            <div className="font-medium text-neutral-800 dark:text-neutral-100">
              {displayAddress.receiverName}
            </div>
            <div className="text-sm text-neutral-600 dark:text-neutral-400">
              {displayAddress.phone}
            </div>
            <div className="text-sm text-neutral-700 dark:text-neutral-300">
              {formatAddressDisplay(displayAddress)}
            </div>
            {displayAddress.notes && (
              <div className="text-xs text-neutral-500 dark:text-neutral-400 italic">
                {t('profile.address.form.notes')}: {displayAddress.notes}
              </div>
            )}
          </div>
        ) : (
          <div className="text-neutral-600 dark:text-neutral-400 text-sm">
            {t('profile.address.messages.noAddressSelected')}
          </div>
        )}

        <div className="flex items-center space-x-3 mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-700">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowModal(true)}
            disabled={disabled}
          >
            {displayAddress ? t('profile.address.actions.change') : t('profile.address.actions.select')}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onAddNewAddress}
            disabled={disabled}
            className="text-primary-600 dark:text-primary-400"
          >
            + {t('profile.address.actions.addNew')}
          </Button>
        </div>
      </div>

      {/* Address Selection Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={t('profile.address.actions.selectAddress')}
        size="lg"
      >
        <div className="space-y-4">
          {addresses.map((address) => (
            <div
              key={address.id}
              className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                selectedAddressId === address.id
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-neutral-200 dark:border-neutral-700 hover:border-primary-300 dark:hover:border-primary-600'
              }`}
              onClick={() => handleAddressSelect(address)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
                      {getAddressLabelDisplay(address.addressLabel)}
                    </span>
                    {address.isDefault && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400">
                        {t('profile.address.labels.default')}
                      </span>
                    )}
                  </div>
                  
                  <div className="font-medium text-neutral-800 dark:text-neutral-100 mb-1">
                    {address.receiverName}
                  </div>
                  <div className="text-sm text-neutral-600 dark:text-neutral-400 mb-1">
                    {address.phone}
                  </div>
                  <div className="text-sm text-neutral-700 dark:text-neutral-300">
                    {formatAddressDisplay(address)}
                  </div>
                  {address.notes && (
                    <div className="text-xs text-neutral-500 dark:text-neutral-400 italic mt-1">
                      {t('profile.address.form.notes')}: {address.notes}
                    </div>
                  )}
                </div>

                {selectedAddressId === address.id && (
                  <div className="text-primary-600 dark:text-primary-400">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </div>
            </div>
          ))}

          <div className="pt-4 border-t border-neutral-200 dark:border-neutral-700">
            <Button
              variant="outline"
              onClick={() => {
                setShowModal(false);
                onAddNewAddress();
              }}
              className="w-full"
            >
              + {t('profile.address.actions.addNew')}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default AddressSelector;