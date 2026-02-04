import React from 'react';
import { useTranslation } from 'react-i18next';
import { PremiumButton } from '@/components/common';

interface ConfirmCancelOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  orderNumber: string;
  isLoading?: boolean;
}

const ConfirmCancelOrderModal: React.FC<ConfirmCancelOrderModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  orderNumber,
  isLoading = false,
}) => {
  const { t } = useTranslation();

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !isLoading) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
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
                    d="M12 9v2m0 4h.01M6.938 4h10.124c1.54 0 2.502 1.667 1.732 2.5L13.732 12c-.77.833-1.964.833-2.732 0L5.082 6.5C4.312 5.667 5.274 4 6.938 4z"
                  />
                </svg>
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                Xác nhận hủy đơn hàng
              </h3>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 pb-6">
          <p className="text-neutral-600 dark:text-neutral-300 mb-3">
            Bạn có chắc chắn muốn hủy đơn hàng{' '}
            <span className="font-semibold text-neutral-800 dark:text-neutral-100">
              #{orderNumber}
            </span>{' '}
            không?
          </p>
          
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-md p-3 mb-4">
            <div className="flex items-start space-x-2">
              <svg className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div className="text-sm text-amber-700 dark:text-amber-300">
                <p className="font-medium mb-1">Lưu ý quan trọng:</p>
                <ul className="space-y-1 text-xs">
                  <li>• Đơn hàng sẽ được hủy ngay lập tức</li>
                  <li>• Số lượng sản phẩm sẽ được hoàn trả vào kho</li>
                  <li>• Bạn sẽ nhận email thông báo hủy đơn</li>
                  <li>• Chỉ đơn COD chưa thanh toán mới có thể hủy</li>
                </ul>
              </div>
            </div>
          </div>

          <p className="text-sm text-red-600 dark:text-red-400">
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
              Giữ lại đơn hàng
            </PremiumButton>
            <PremiumButton
              variant="danger"
              onClick={onConfirm}
              isProcessing={isLoading}
              processingText="Đang hủy đơn..."
              iconType="trash"
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Xác nhận hủy
            </PremiumButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmCancelOrderModal;