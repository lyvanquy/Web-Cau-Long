import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Button from '@/components/common/Button';
import { PremiumButton } from '@/components/common';
import Badge, { BadgeVariant } from '@/components/common/Badge';
import { TrackingModal } from '@/components/order';
import ConfirmCancelOrderModal from '@/components/common/ConfirmCancelOrderModal';
import {
  useGetUserOrdersQuery,
  useCancelOrderMutation,
  useRepayOrderMutation,
  useCheckOrderCancellationStatusQuery,
} from '@/services/orderApi';
import { formatPrice } from '@/utils/format';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { toast } from '@/utils/toast';

// Order status badge variants
const statusVariants: Record<string, { variant: BadgeVariant; label: string }> =
  {
    pending: { variant: 'warning', label: 'Pending' },
    processing: { variant: 'info', label: 'Processing' },
    shipped: { variant: 'primary', label: 'Shipped' },
    delivered: { variant: 'success', label: 'Delivered' },
    cancelled: { variant: 'error', label: 'Cancelled' },
  };

// Payment status colors
const paymentStatusColors: Record<string, string> = {
  pending:
    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  paid: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  failed: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  refunded: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
};

// Enhanced Cancel Button Component
interface CancelButtonProps {
  orderId: string;
  orderNumber: string;
  orderStatus: string;
  paymentMethod: string;
  onCancel: (orderId: string, orderNumber: string) => void;
  isLoading: boolean;
}

const CancelButton: React.FC<CancelButtonProps> = ({ 
  orderId, 
  orderNumber, 
  orderStatus, 
  paymentMethod, 
  onCancel, 
  isLoading 
}) => {
  const { t } = useTranslation();
  const { data: cancellationStatus, isLoading: isCheckingStatus } = useCheckOrderCancellationStatusQuery(orderId);

  // Quick local check for obvious cases to improve UX
  const canCancelLocally = () => {
    // If already cancelled or delivered, don't show button
    if (orderStatus === 'cancelled' || orderStatus === 'delivered') {
      return false;
    }
    // If not COD, don't show button
    if (paymentMethod !== 'cod') {
      return false;
    }
    return true;
  };

  // Don't show button if local checks fail or if server says no
  if (!canCancelLocally() || isCheckingStatus || !cancellationStatus?.data?.canCancel) {
    return null;
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => onCancel(orderId, orderNumber)}
      disabled={isLoading}
      className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20 transition-colors"
      title={cancellationStatus.data.reason}
    >
      {isLoading ? (
        <>
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-red-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Đang hủy...
        </>
      ) : (
        <>
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
          Hủy đơn hàng
        </>
      )}
    </Button>
  );
};

const OrdersPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [cancellingOrder, setCancellingOrder] = useState<string | null>(null);
  const [repayingOrder, setRepayingOrder] = useState<string | null>(null);
  const [trackingOrder, setTrackingOrder] = useState<{
    orderNumber: string;
    orderInfo: { id: string; total: number; createdAt: string };
  } | null>(null);
  
  // Cancel confirmation modal state
  const [cancelModal, setCancelModal] = useState<{
    isOpen: boolean;
    orderId: string;
    orderNumber: string;
  }>({
    isOpen: false,
    orderId: '',
    orderNumber: '',
  });

  // Fetch orders
  const {
    data: ordersResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetUserOrdersQuery({ page: currentPage, limit: 10 }, { skip: !user });

  // Cancel order mutation
  const [cancelOrder] = useCancelOrderMutation();

  // Repay order mutation  
  const [repayOrder] = useRepayOrderMutation();

  // Toggle order details
  const toggleOrderDetails = (orderId: string) => {
    setSelectedOrder(selectedOrder === orderId ? null : orderId);
  };

  // Handle cancel order - open modal
  const handleCancelOrder = (orderId: string, orderNumber: string) => {
    setCancelModal({
      isOpen: true,
      orderId,
      orderNumber,
    });
  };

  // Handle confirm cancel - actual cancellation
  const handleConfirmCancel = async () => {
    const { orderId } = cancelModal;
    
    setCancellingOrder(orderId);
    
    try {
      await cancelOrder(orderId).unwrap();
      
      // Show success message
      toast.success('Đơn hàng đã được hủy thành công!');
      
      // Close modal
      setCancelModal({ isOpen: false, orderId: '', orderNumber: '' });
      
      // Refresh orders immediately
      refetch();
      
    } catch (error: any) {
      console.error('Failed to cancel order:', error);
      
      // Show specific error message if available
      const errorMessage = error?.data?.message || 'Có lỗi xảy ra khi hủy đơn hàng';
      toast.error(errorMessage);
      
    } finally {
      setCancellingOrder(null);
    }
  };

  // Close cancel modal
  const handleCloseCancelModal = () => {
    if (cancellingOrder) return; // Prevent closing while cancelling
    setCancelModal({ isOpen: false, orderId: '', orderNumber: '' });
  };

  // Handle repay order
  const handleRepayOrder = async (orderId: string) => {
    if (!confirm(t('orders.repayConfirm'))) return;

    setRepayingOrder(orderId);
    try {
      const response = await repayOrder(orderId).unwrap();
      // Redirect to payment page or show success message
      if (response.data?.paymentUrl) {
        window.location.href = response.data.paymentUrl;
      } else {
        // If no payment URL is returned, stay on orders page and show success message
        toast.success(t('payment.initializingPayment'));
        // Refresh orders list
        refetch();
      }
    } catch (error) {
      console.error('Failed to repay order:', error);
      toast.error(t('payment.errors.initializationFailed'));
    } finally {
      setRepayingOrder(null);
    }
  };

  // Handle pagination
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSelectedOrder(null);
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  // Rest of the component remains the same...
  // [Include the existing JSX structure but replace the cancel button logic]
  
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-neutral-900">
      {/* Existing JSX structure... */}
      
      {/* Cancel Confirmation Modal */}
      <ConfirmCancelOrderModal
        isOpen={cancelModal.isOpen}
        onClose={handleCloseCancelModal}
        onConfirm={handleConfirmCancel}
        orderNumber={cancelModal.orderNumber}
        isLoading={cancellingOrder === cancelModal.orderId}
      />
      
      {/* Replace the old CancelButton usage with the new enhanced version */}
      {/* In the order rendering section, replace: */}
      {/*
        <CancelButton
          orderId={order.id}
          onCancel={handleCancelOrder}
          isLoading={cancellingOrder === order.id}
        />
      */}
      {/* With: */}
      {/*
        <CancelButton
          orderId={order.id}
          orderNumber={order.number}
          orderStatus={order.status}
          paymentMethod={order.paymentMethod}
          onCancel={handleCancelOrder}
          isLoading={cancellingOrder === order.id}
        />
      */}
    </div>
  );
};

export default OrdersPage;