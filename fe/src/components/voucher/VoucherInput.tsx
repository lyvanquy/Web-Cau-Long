import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import PremiumButton from '@/components/common/PremiumButton';
import { useValidateVoucherMutation } from '@/services/voucherApi';
import { formatPrice } from '@/utils/format';

interface VoucherInputProps {
  orderValue: number;
  shippingCost?: number;
  onVoucherApplied?: (voucherData: {
    code: string;
    discount: number;
    voucherName: string;
    voucherType: string;
  }) => void;
  onVoucherRemoved?: () => void;
  appliedVoucher?: {
    code: string;
    discount: number;
    voucherName: string;
    voucherType: string;
  } | null;
  disabled?: boolean;
  className?: string;
}

const VoucherInput: React.FC<VoucherInputProps> = ({
  orderValue,
  shippingCost = 0,
  onVoucherApplied,
  onVoucherRemoved,
  appliedVoucher,
  disabled = false,
  className = '',
}) => {
  const { t } = useTranslation();
  const [voucherCode, setVoucherCode] = useState('');
  const [error, setError] = useState('');
  
  const [validateVoucher, { isLoading }] = useValidateVoucherMutation();

  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) {
      setError('Vui lòng nhập mã voucher');
      return;
    }

    setError('');

    try {
      const result = await validateVoucher({
        code: voucherCode.trim(),
        orderValue,
        shippingCost,
      }).unwrap();

      if (result.success && result.data) {
        // Apply voucher
        onVoucherApplied?.({
          code: result.data.voucher.code,
          discount: result.data.discount,
          voucherName: result.data.voucher.name,
          voucherType: result.data.voucher.type,
        });
        
        setVoucherCode('');
        setError('');
      }
    } catch (error: any) {
      const errorMessage = error.data?.message || error.message || 'Mã voucher không hợp lệ';
      setError(errorMessage);
    }
  };

  const handleRemoveVoucher = () => {
    onVoucherRemoved?.();
    setVoucherCode('');
    setError('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleApplyVoucher();
    }
  };

  const getDiscountIcon = (type: string) => {
    switch (type) {
      case 'percentage':
        return '📊';
      case 'fixed_amount':
        return '💰';
      case 'free_shipping':
        return '🚚';
      default:
        return '🎫';
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Voucher Input Section */}
      {!appliedVoucher && (
        <div className="border-t border-neutral-200 dark:border-neutral-700 pt-4">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-lg">🎫</span>
            <h3 className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
              Mã giảm giá
            </h3>
          </div>
          
          <div className="flex space-x-2">
            <div className="flex-1">
              <input
                type="text"
                value={voucherCode}
                onChange={(e) => {
                  setVoucherCode(e.target.value.toUpperCase());
                  if (error) setError('');
                }}
                onKeyPress={handleKeyPress}
                placeholder="Nhập mã voucher"
                disabled={disabled || isLoading}
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg 
                  bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100
                  placeholder:text-neutral-400 dark:placeholder:text-neutral-500
                  focus:ring-2 focus:ring-primary-500 focus:border-primary-500
                  disabled:opacity-50 disabled:cursor-not-allowed
                  text-sm"
              />
            </div>
            
            <PremiumButton
              variant="outline"
              size="small"
              onClick={handleApplyVoucher}
              isProcessing={isLoading}
              processingText="Đang kiểm tra..."
              disabled={disabled || !voucherCode.trim()}
              className="px-4 py-2 text-sm"
            >
              Áp dụng
            </PremiumButton>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center space-x-1">
              <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          )}
        </div>
      )}

      {/* Applied Voucher Display */}
      {appliedVoucher && (
        <div className="border-t border-neutral-200 dark:border-neutral-700 pt-4">
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">
                  {getDiscountIcon(appliedVoucher.voucherType)}
                </span>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-sm font-bold text-green-800 dark:text-green-200 bg-green-100 dark:bg-green-800 px-2 py-1 rounded">
                      {appliedVoucher.code}
                    </span>
                  </div>
                  <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                    {appliedVoucher.voucherName}
                  </p>
                  <p className="text-sm font-semibold text-green-800 dark:text-green-200">
                    Giảm {formatPrice(appliedVoucher.discount)}
                  </p>
                </div>
              </div>

              <button
                onClick={handleRemoveVoucher}
                disabled={disabled}
                className="text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-200 
                  disabled:opacity-50 disabled:cursor-not-allowed p-1"
                title="Xóa voucher"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoucherInput;