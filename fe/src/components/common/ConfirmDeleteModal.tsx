import React from 'react';
import { useTranslation } from 'react-i18next';
import { PremiumButton } from '@/components/common';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  itemName?: string;
  isLoading?: boolean;
}

const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  itemName,
  isLoading = false,
}) => {
  const { t } = useTranslation();

  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-xl max-w-md w-full mx-4 transform animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="p-6 pb-4">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-red-600 dark:text-red-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.082 16.5c-.77.833.192 2.5 1.732 2.5z"
                  />
                </svg>
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                {title || 'Xác nhận xóa'}
              </h3>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 pb-6">
          <p className="text-neutral-600 dark:text-neutral-300 mb-1">
            {message || 'Bạn có chắc chắn muốn xóa'}
            {itemName && (
              <span className="font-medium text-neutral-800 dark:text-neutral-100">
                {' '}{itemName}
              </span>
            )}
            ?
          </p>
          <p className="text-sm text-red-600 dark:text-red-400 mt-2">
            ⚠️ Hành động này không thể hoàn tác.
          </p>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 bg-neutral-50 dark:bg-neutral-700/50 rounded-b-lg">
          <div className="flex justify-end space-x-3">
            <PremiumButton
              variant="ghost"
              onClick={onClose}
              disabled={isLoading}
              className="text-neutral-600 dark:text-neutral-400"
            >
              Hủy bỏ
            </PremiumButton>
            <PremiumButton
              variant="danger"
              onClick={handleConfirm}
              isProcessing={isLoading}
              processingText="Đang xóa..."
              iconType="trash"
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Xóa ngay
            </PremiumButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;