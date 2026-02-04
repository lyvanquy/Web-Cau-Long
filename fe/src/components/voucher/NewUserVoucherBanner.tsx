import React, { useState } from 'react';
import { useGetNewUserVoucherQuery } from '@/services/voucherApi';
import { formatPrice } from '@/utils/format';
import { useAuth } from '@/hooks/useAuth';

const NewUserVoucherBanner: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [isCopied, setIsCopied] = useState(false);

  // Chỉ gọi API khi user đã login
  const { 
    data, 
    isLoading, 
    error 
  } = useGetNewUserVoucherQuery(undefined, {
    skip: !isAuthenticated || !user
  });

  // Không hiển thị banner nếu:
  // - User chưa login
  // - Đang loading
  // - Có lỗi
  // - Không có voucher
  if (!isAuthenticated || !user || isLoading || error || !data?.data) {
    return null;
  }

  const voucher = data.data;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(voucher.code);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy voucher code:', err);
    }
  };


  const getVoucherDisplayValue = () => {
    switch (voucher.type) {
      case 'percentage':
        return `${voucher.value}%`;
      case 'fixed_amount':
        return formatPrice(voucher.value);
      case 'free_shipping':
        return 'Miễn phí ship';
      default:
        return voucher.value;
    }
  };

  const getVoucherIcon = () => {
    switch (voucher.type) {
      case 'percentage':
        return '💰';
      case 'fixed_amount':
        return '💰';
      case 'free_shipping':
        return '🚚';
      default:
        return '🎫';
    }
  };

  return (
    <div className="relative bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl p-6 mb-8 text-white shadow-lg animate-fadeIn">

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="text-4xl">{getVoucherIcon()}</div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl font-bold">🎉 Chúc mừng!</span>
              <span className="bg-white/20 px-2 py-1 rounded-full text-sm font-medium">
                Khách hàng mới
              </span>
            </div>
            
            <h3 className="text-xl font-bold mb-2">{voucher.name}</h3>
            <p className="text-white/90 text-sm mb-3 max-w-2xl">
              {voucher.description}
            </p>
            
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <span className="text-white/80">Giảm:</span>
                <span className="font-bold text-lg text-yellow-300">
                  {getVoucherDisplayValue()}
                </span>
              </div>
              
              {voucher.minOrderValue && (
                <div className="flex items-center gap-1">
                  <span className="text-white/80">Đơn tối thiểu:</span>
                  <span className="font-semibold">
                    {formatPrice(voucher.minOrderValue)}
                  </span>
                </div>
              )}
              
              {voucher.maxDiscount && voucher.type === 'percentage' && (
                <div className="flex items-center gap-1">
                  <span className="text-white/80">Giảm tối đa:</span>
                  <span className="font-semibold">
                    {formatPrice(voucher.maxDiscount)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Voucher Code Section */}
        <div className="flex flex-col items-center lg:items-end gap-3">
          <div className="bg-white/15 backdrop-blur-sm border border-white/20 rounded-lg p-4 text-center">
            <p className="text-white/80 text-sm font-medium mb-2">Mã giảm giá</p>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xl font-bold bg-white/20 px-3 py-2 rounded-lg tracking-wider">
                {voucher.code}
              </span>
            </div>
          </div>

          <button
            onClick={handleCopyCode}
            className="flex items-center gap-2 bg-white/20 hover:bg-white/30 transition-colors px-4 py-2 rounded-lg font-medium text-sm"
          >
            {isCopied ? (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Đã sao chép!
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Sao chép mã
              </>
            )}
          </button>
        </div>
      </div>

      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden rounded-xl pointer-events-none">
        <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full"></div>
        <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-white/5 rounded-full"></div>
        <div className="absolute top-1/2 left-1/4 w-2 h-2 bg-white/30 rounded-full animate-pulse"></div>
        <div className="absolute top-1/4 right-1/3 w-1 h-1 bg-white/40 rounded-full animate-pulse delay-1000"></div>
      </div>
    </div>
  );
};

export default NewUserVoucherBanner;