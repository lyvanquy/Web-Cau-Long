import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { skipToken } from '@reduxjs/toolkit/query';
import { RootState } from '@/store';
import {
  useGetAddressesQuery,
  useAddAddressMutation,
  useUpdateAddressMutation,
  useDeleteAddressMutation,
  useSetDefaultAddressMutation,
} from '@/services/userApi';
import { addNotification } from '@/features/ui/uiSlice';
import { useDispatch } from 'react-redux';
import Button from '@/components/common/Button';
import { PremiumButton } from '@/components/common';
import ConfirmDeleteModal from '@/components/common/ConfirmDeleteModal';
import AddressCard from './AddressCard';
import AddressForm from './AddressForm';
import { Address, AddressFormData } from '@/types/user.types';

const AddressManagement: React.FC = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  // Local state
  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    address: Address | null;
  }>({ isOpen: false, address: null });

  // API hooks
  const {
    data: addresses = [],
    isLoading: isLoadingAddresses,
    error: addressesError,
    refetch,
  } = useGetAddressesQuery(isAuthenticated ? undefined : skipToken);

  const [addAddress, { isLoading: isAdding }] = useAddAddressMutation();
  const [updateAddress, { isLoading: isUpdating }] = useUpdateAddressMutation();
  const [deleteAddress, { isLoading: isDeleting }] = useDeleteAddressMutation();
  const [setDefaultAddress, { isLoading: isSettingDefault }] = useSetDefaultAddressMutation();

  // Handlers
  const handleAddNew = () => {
    setEditingAddress(null);
    setShowForm(true);
  };

  const handleEdit = (address: Address) => {
    // Find the most up-to-date address from current data
    const currentAddress = addresses.find(addr => addr.id === address.id) || address;
    setEditingAddress(currentAddress);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingAddress(null);
  };

  const handleSubmit = async (formData: AddressFormData) => {
    try {
      // Create clean addressData object without any potential circular references
      const addressData = {
        receiverName: String(formData.receiverName || ''),
        phone: String(formData.phone || ''),
        province: String(formData.province || ''),
        ward: String(formData.ward || ''),
        detailAddress: String(formData.detailAddress || ''),
        addressLabel: (formData.addressLabel || 'home') as 'home' | 'office' | 'other',
        notes: String(formData.notes || ''),
        provinceId: Number(formData.provinceId) || null,
        wardId: Number(formData.wardId) || null,
        isDefault: Boolean(formData.isDefault),
        // Legacy fields for backward compatibility
        zip: '00000',
        country: 'VN',
      };

      if (editingAddress) {
        // Update existing address
        await updateAddress({
          id: editingAddress.id,
          ...addressData,
        }).unwrap();

        dispatch(
          addNotification({
            type: 'success',
            message: t('profile.address.messages.updateSuccess'),
            duration: 3000,
          })
        );
        
        // Force refresh addresses list to ensure UI is updated
        refetch();
      } else {
        // Add new address
        await addAddress(addressData).unwrap();

        dispatch(
          addNotification({
            type: 'success',
            message: t('profile.address.messages.addSuccess'),
            duration: 3000,
          })
        );
      }

      handleCloseForm();
      refetch();
    } catch (error: any) {
      
      dispatch(
        addNotification({
          type: 'error',
          message: error.data?.message || t('profile.address.messages.error'),
          duration: 5000,
        })
      );
    }
  };

  const handleDeleteClick = (addressId: string) => {
    const address = addresses.find(addr => addr.id === addressId);
    if (address) {
      setDeleteModal({ isOpen: true, address });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.address) return;

    try {
      await deleteAddress(deleteModal.address.id).unwrap();
      dispatch(
        addNotification({
          type: 'success',
          message: t('profile.address.messages.deleteSuccess'),
          duration: 3000,
        })
      );
      setDeleteModal({ isOpen: false, address: null });
      refetch();
    } catch (error: any) {
      console.error('Delete address error:', error);
      dispatch(
        addNotification({
          type: 'error',
          message: error.data?.message || t('profile.address.messages.deleteError'),
          duration: 5000,
        })
      );
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, address: null });
  };

  const handleSetDefault = async (addressId: string) => {
    try {
      await setDefaultAddress(addressId).unwrap();
      dispatch(
        addNotification({
          type: 'success',
          message: t('profile.address.messages.setDefaultSuccess'),
          duration: 3000,
        })
      );
      refetch();
    } catch (error: any) {
      console.error('Set default address error:', error);
      dispatch(
        addNotification({
          type: 'error',
          message: error.data?.message || t('profile.address.messages.setDefaultError'),
          duration: 5000,
        })
      );
    }
  };

  // Loading state
  if (isLoadingAddresses) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // Error state
  if (addressesError) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
        <div className="text-red-700 dark:text-red-400">
          {t('profile.address.messages.loadError')}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          className="mt-2"
        >
          {t('profile.address.retry')}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-neutral-800 dark:text-neutral-100">
            {t('profile.address.title')}
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            {t('profile.address.subtitle')}
          </p>
        </div>

        {!showForm && (
          <PremiumButton
            variant="primary"
            iconType="none"
            onClick={handleAddNew}
          >
            {t('profile.address.addNew')}
          </PremiumButton>
        )}
      </div>

      {/* Form */}
      {showForm && (
        <AddressForm
          address={editingAddress}
          onSubmit={handleSubmit}
          onCancel={handleCloseForm}
          isLoading={isAdding || isUpdating}
          mode={editingAddress ? 'edit' : 'create'}
        />
      )}

      {/* Address List */}
      {!showForm && (
        <div className="space-y-4">
          {addresses.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 mx-auto mb-4 bg-neutral-100 dark:bg-neutral-700 rounded-full flex items-center justify-center">
                <svg
                  className="w-12 h-12 text-neutral-400 dark:text-neutral-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-100 mb-2">
                {t('profile.address.empty.title')}
              </h3>
              <p className="text-neutral-600 dark:text-neutral-400 mb-4">
                {t('profile.address.empty.description')}
              </p>
              <Button variant="primary" onClick={handleAddNew}>
                {t('profile.address.addFirst')}
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {addresses.map((address) => (
                <AddressCard
                  key={address.id}
                  address={address}
                  onEdit={handleEdit}
                  onDelete={handleDeleteClick}
                  onSetDefault={handleSetDefault}
                  isSetDefaultLoading={isSettingDefault}
                  isDeleteLoading={isDeleting}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        isOpen={deleteModal.isOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Xóa địa chỉ"
        message="Bạn có chắc chắn muốn xóa địa chỉ"
        itemName={deleteModal.address ? `"${deleteModal.address.receiverName}"` : ''}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default AddressManagement;