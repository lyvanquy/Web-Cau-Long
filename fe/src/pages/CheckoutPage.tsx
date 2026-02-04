import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Button } from 'antd';
import {
  ArrowRightOutlined,
  CheckCircleOutlined,
  LoadingOutlined,
} from '@ant-design/icons';

import CustomButton from '@/components/common/Button';
import PremiumButton from '@/components/common/PremiumButton';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import CartItem from '@/components/features/CartItem';
import StripePaymentForm from '@/components/payment/StripePaymentForm';
import SepayQRPayment from '@/components/payment/SepayQRPayment';
import AddressSelector from '@/components/address/AddressSelector';
import AddressForm from '@/components/address/AddressForm';
import VoucherInput from '@/components/voucher/VoucherInput';
import { RootState } from '@/store';
import { clearCart, initializeCart, addItem, removeItem } from '@/features/cart/cartSlice';
import { addNotification } from '@/features/ui/uiSlice';
import { clearJustLoggedIn } from '@/features/auth/authSlice';
import { formatPrice } from '@/utils/format';
import { useCreateOrderMutation } from '@/services/orderApi';
import { cartApi, useGetCartCountQuery } from '@/services/cartApi';
import { useAddAddressMutation, useGetAddressesQuery } from '@/services/userApi';
import { skipToken } from '@reduxjs/toolkit/query';
import { Address, AddressFormData } from '@/types/user.types';
import { useAuth } from '@/hooks/useAuth';
import { useBuyNowItems, useBuyNowSubtotal } from '@/hooks/useBuyNowItems';
import { validatePhoneNumber } from '@/utils/phoneValidation';

const CheckoutPage: React.FC = () => {
  const { t } = useTranslation();
  const { items, subtotal: cartSubtotal } = useSelector((state: RootState) => state.cart);
  const { user, justLoggedIn } = useSelector((state: RootState) => state.auth);
  const { isAuthenticated } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Check if this is Buy Now flow
  const isBuyNow = searchParams.get('buyNow') === 'true';
  
  // Lấy số lượng giỏ hàng từ server - chỉ query khi đã authenticated
  const { data: serverCartCount } = useGetCartCountQuery(undefined, {
    skip: !isAuthenticated,
  });

  // Get filtered items based on Buy Now flow
  const displayItems = useBuyNowItems(items, isBuyNow);
  const displaySubtotal = useBuyNowSubtotal(displayItems);

  // Debug Redux cart state
  console.log('🛒 CHECKOUT Redux State:', { 
    itemsCount: items?.length, 
    items: items?.slice(0, 2), // Only show first 2 items to avoid clutter
    displayItemsCount: displayItems?.length, 
    displayItems: displayItems?.slice(0, 2), // Only show first 2 items
    cartSubtotal,
    displaySubtotal,
    serverCartCount,
    justLoggedIn,
    isAuthenticated
  });

  // Đảm bảo giỏ hàng được khởi tạo khi trang được tải
  useEffect(() => {
    // Check authentication first
    const token = localStorage.getItem('token');
    console.log('🔍 CHECKOUT Initial auth check:', {
      hasToken: !!token,
      isAuthenticated,
      hasUser: !!user
    });

    // If no token but trying to access checkout, redirect to login
    if (!token && !isBuyNow) {
      console.log('❌ No token in checkout, redirecting to login');
      navigate('/login');
      return;
    }

    // Kiểm tra xem URL có chứa tham số
    const searchParams = new URLSearchParams(window.location.search);
    const isBuyNow = searchParams.get('buyNow') === 'true';

    // Kiểm tra cả hai loại URL (cũ và mới)
    const repayOrderId =
      searchParams.get('repayOrder') || searchParams.get('orderId');
    const repayAmount = searchParams.get('amount');

    // Kiểm tra xem URL có phải là URL cũ không (/checkout/payment)
    const isOldPaymentUrl =
      window.location.pathname.includes('/checkout/payment');

    // Nếu là URL cũ, chuyển hướng đến URL mới
    if (isOldPaymentUrl && repayOrderId && repayAmount) {
      navigate(`/checkout?repayOrder=${repayOrderId}&amount=${repayAmount}`, {
        replace: true,
      });
      return;
    }

    // Kiểm tra xem người dùng đang thanh toán lại đơn hàng hay không
    if (repayOrderId && repayAmount) {
  
      // Đặt thông tin đơn hàng hiện tại để thanh toán
      setCurrentOrder({
        id: repayOrderId,
        total: parseFloat(repayAmount),
        isRepay: true,
      });

      // Đặt phương thức thanh toán mặc định
      setFormData((prev) => ({
        ...prev,
        paymentMethod: 'stripe',
      }));

      return;
    }

    // Kiểm tra xem người dùng vừa thực hiện hành động "Mua ngay" hay không
    const isBuyNowAction = sessionStorage.getItem('buyNowAction') === 'true';

    // Nếu người dùng vừa thực hiện hành động "Mua ngay", không chuyển hướng
    if (isBuyNow || isBuyNowAction) {
      // Xóa cờ sau khi đã sử dụng
      sessionStorage.removeItem('buyNowAction');

      // Đảm bảo giỏ hàng được khởi tạo
      dispatch(initializeCart());

      // Buy Now items will be handled by useCartMerge for authenticated users
      // For guest users, add Buy Now item to local cart
      if (!isAuthenticated) {
        const buyNowItemStr = sessionStorage.getItem('buyNowItem');
        if (buyNowItemStr) {
          try {
            const buyNowItem = JSON.parse(buyNowItemStr);
            dispatch(addItem(buyNowItem));
            sessionStorage.removeItem('buyNowItem');
          } catch (error) {
            console.error('Error parsing buyNowItem:', error);
          }
        }
      }

      return;
    }

    // Khởi tạo giỏ hàng
    dispatch(initializeCart());

    // Kiểm tra localStorage trực tiếp để đảm bảo không có dữ liệu giỏ hàng cũ
    // Chỉ chuyển hướng nếu không phải đang thanh toán lại đơn hàng và không phải vừa đăng nhập
    const cartItems = localStorage.getItem('cartItems');
    
    // Delay redirect check to allow cart merge to complete
    const timer = setTimeout(() => {
      // Skip empty cart check for justLoggedIn users - let them see checkout page
      // The cart will be populated by useCartMerge hook
      // Also skip if serverCartCount > 0 (cart merge was successful)
      // Skip if not authenticated (serverCartCount will be undefined)
      if (!justLoggedIn && !repayOrderId && isAuthenticated && serverCartCount === 0) {
        // Only check for authenticated users who didn't just log in AND server cart is empty
        if (!cartItems || cartItems === '[]') {
          console.log('🛒 CHECKOUT: Redirecting to shop - localStorage empty, authenticated, not just logged in, server cart empty');
          navigate('/shop');
          dispatch(
            addNotification({
              type: 'info',
              message: t('checkout.emptyCart.redirectMessage'),
            })
          );
        }
      } else {
        console.log('🛒 CHECKOUT: Skipping empty cart check', { justLoggedIn, repayOrderId, cartItems: cartItems?.length, serverCartCount, isAuthenticated });
      }
    }, 1000); // 1 second delay to allow cart merge

    return () => clearTimeout(timer);
  }, [dispatch, navigate, t, justLoggedIn, serverCartCount, isAuthenticated]);

  // Clear justLoggedIn flag sau khi đã xử lý xong để tránh ảnh hưởng tới lần sau
  useEffect(() => {
    if (justLoggedIn) {
      const timer = setTimeout(() => {
        dispatch(clearJustLoggedIn());
      }, 3000); // Clear sau 3 giây để đủ thời gian cho cart merge
      return () => clearTimeout(timer);
    }
  }, [justLoggedIn, dispatch]);

  const [createOrder] = useCreateOrderMutation();

  // Payment methods with i18n
  const paymentMethods = [
    { value: 'stripe', label: t('checkout.paymentMethod.creditCard') },
    { value: 'sepay_qr', label: t('checkout.paymentMethod.sepayQR') },
    { value: 'cod', label: t('checkout.paymentMethod.cashOnDelivery') },
  ];

  // Shipping methods with i18n
  const shippingMethods = [
    {
      value: 'standard',
      label: t('checkout.shippingMethod.standard'),
      price: 30000,
    },
    {
      value: 'express',
      label: t('checkout.shippingMethod.express'),
      price: 50000,
    },
    {
      value: 'free',
      label: t('checkout.shippingMethod.free'),
      price: 0,
    },
  ];

  // Form state - simplified to only necessary fields
  const [formData, setFormData] = useState({
    shippingMethod: 'standard',
    paymentMethod: 'stripe',
    notes: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<any>(null);
  
  // Address management state
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);

  // Voucher state
  const [appliedVoucher, setAppliedVoucher] = useState<{
    code: string;
    discount: number;
    voucherName: string;
    voucherType: string;
  } | null>(null);

  // Address API
  const [addAddress, { isLoading: isAddingAddress }] = useAddAddressMutation();
  const { data: addresses = [] } = useGetAddressesQuery(user ? undefined : skipToken);

  // Auto-select default address when addresses are loaded
  useEffect(() => {
    if (addresses.length > 0 && !selectedAddress) {
      const defaultAddress = addresses.find(addr => addr.isDefault);
      if (defaultAddress) {
        setSelectedAddress(defaultAddress);
      } else {
        // If no default address, select the first one
        setSelectedAddress(addresses[0]);
      }
    }
  }, [addresses, selectedAddress]);



  // Calculate totals - using display subtotal (filtered for Buy Now vs all items)
  const subtotal = isBuyNow ? displaySubtotal : cartSubtotal;
  const selectedShipping = shippingMethods.find(
    (method) => method.value === formData.shippingMethod
  );
  const shippingCost = selectedShipping?.price || 0;
  const tax = subtotal * 0.07; // 7% tax
  const voucherDiscount = appliedVoucher?.discount || 0;
  const total = subtotal + shippingCost + tax - voucherDiscount;

  // Handle form input changes
  const handleInputChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  // Voucher handlers
  const handleVoucherApplied = (voucherData: {
    code: string;
    discount: number;
    voucherName: string;
    voucherType: string;
  }) => {
    setAppliedVoucher(voucherData);
    dispatch(addNotification({
      type: 'success',
      message: `Áp dụng voucher ${voucherData.code} thành công!`,
      duration: 3000,
    }));
  };

  const handleVoucherRemoved = () => {
    setAppliedVoucher(null);
    dispatch(addNotification({
      type: 'info',
      message: 'Đã xóa voucher',
      duration: 2000,
    }));
  };

  // Validate form
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    console.log('🔍 Validating form:', {
      selectedAddress,
      addresses: addresses.length,
      user: !!user
    });

    // Check if address is selected
    if (!selectedAddress) {
      newErrors.address = 'Vui lòng chọn địa chỉ giao hàng';
      console.log('❌ Address validation failed');
      dispatch(
        addNotification({
          type: 'error',
          message: addresses.length === 0 
            ? 'Vui lòng thêm địa chỉ giao hàng trước khi tiếp tục'
            : 'Vui lòng chọn địa chỉ giao hàng trước khi tiếp tục',
          duration: 3000,
        })
      );
    }

    // Validate address data completeness
    if (selectedAddress) {
      if (!selectedAddress.receiverName?.trim()) {
        newErrors.receiverName = 'Tên người nhận không được để trống';
      }
      const phoneValidation = validatePhoneNumber(selectedAddress.phone || '', true);
      if (!phoneValidation.isValid) {
        newErrors.phone = phoneValidation.error || 'Số điện thoại không hợp lệ';
      }
      if (!selectedAddress.detailAddress?.trim()) {
        newErrors.detailAddress = 'Địa chỉ chi tiết không được để trống';
      }
      if (!selectedAddress.ward?.trim()) {
        newErrors.ward = 'Phường/Xã không được để trống';
      }
      if (!selectedAddress.province?.trim()) {
        newErrors.province = 'Tỉnh/Thành phố không được để trống';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Create order
  const handleCreateOrder = async () => {
    if (!validateForm()) {
      return null;
    }

    try {
      // Use selected address data for shipping
      const receiverName = selectedAddress?.receiverName?.trim() || '';
      const nameParts = receiverName.split(' ').filter(part => part.length > 0);
      const shippingFirstName = nameParts[0] || 'Unknown';
      const shippingLastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
      
      const orderData = {
        shippingFirstName,
        shippingLastName,
        shippingAddress1: selectedAddress?.detailAddress || '',
        shippingCity: selectedAddress?.ward || '',
        shippingState: selectedAddress?.province || '',
        shippingZip: '00000', // Default zip for Vietnam
        shippingCountry: 'VN',
        shippingPhone: selectedAddress?.phone || '',
        // Use shipping address for billing as well (standard practice)
        billingFirstName: shippingFirstName,
        billingLastName: shippingLastName,
        billingAddress1: selectedAddress?.detailAddress || '',
        billingCity: selectedAddress?.ward || '',
        billingState: selectedAddress?.province || '',
        billingZip: '00000',
        billingCountry: 'VN',
        billingPhone: selectedAddress?.phone || '',
        paymentMethod: formData.paymentMethod,
        notes: formData.notes,
        // Include calculated totals
        subtotal,
        shippingCost,
        tax,
        total,
        // Include voucher information
        voucherCode: appliedVoucher?.code || '',
        voucherDiscount: voucherDiscount,
        // Buy Now support - pass filtered items and flag
        isBuyNow,
        buyNowItems: isBuyNow ? displayItems.map(item => ({
          id: item.id,
          productId: item.productId,
          variantId: item.variantId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
          slug: item.slug,
          sku: item.sku,
          attributes: item.attributes,
          warrantyPackageIds: item.warrantyPackageIds,
          warrantyPackages: item.warrantyPackages,
        })) : null,
      };

      console.log('🔍 FRONTEND DEBUG - isBuyNow:', isBuyNow);
      console.log('🔍 FRONTEND DEBUG - displayItems length:', displayItems.length);
      console.log('🔍 FRONTEND DEBUG - buyNowItems in orderData:', orderData.isBuyNow, orderData.buyNowItems?.length);
      console.log('Creating order with data:', orderData);
      console.log('Selected address:', selectedAddress);
      console.log('Calculated totals:', { subtotal, shippingCost, tax, total });
      console.log('Name parts:', { receiverName, nameParts, shippingFirstName, shippingLastName });
      
      console.log('🚀 Sending order creation request...');
      const response = await createOrder(orderData).unwrap();
      console.log('✅ Order creation response:', response);
      return response.data.order;
    } catch (error: any) {
      console.error('Failed to create order:', error);
      console.error('Error details:', error.data);
      
      // Show specific error message based on error type
      let errorMessage = t('checkout.errors.orderCreationFailed');
      
      if (error.status === 400 && error.data?.message) {
        // Validation error from backend
        errorMessage = error.data.message;
      } else if (error.status === 401) {
        errorMessage = 'Vui lòng đăng nhập để tiếp tục';
      } else if (error.status === 500) {
        errorMessage = 'Lỗi server. Vui lòng thử lại sau hoặc liên hệ hỗ trợ';
      } else if (error.data?.message) {
        errorMessage = error.data.message;
      }
      
      dispatch(
        addNotification({
          type: 'error',
          message: errorMessage,
          duration: 5000,
        })
      );
      return null;
    }
  };

  // Handle payment success
  const handlePaymentSuccess = async (paymentIntent: any) => {
    dispatch(
      addNotification({
        type: 'success',
        message: t('checkout.success.message'),
        duration: 5000,
      })
    );

    // Clear cart
    dispatch(clearCart());

    // Refetch cart count to update header badge
    dispatch(cartApi.util.invalidateTags(['Cart', 'CartCount']));

    // Redirect to orders page
    navigate('/orders');
  };

  // Handle payment error
  const handlePaymentError = (error: string) => {
    dispatch(
      addNotification({
        type: 'error',
        message: error,
        duration: 5000,
      })
    );
  };

  // Handle payment processing state
  const handlePaymentProcessing = (processing: boolean) => {
    setIsProcessing(processing);
  };

  // Address handlers
  const handleAddressSelect = (address: Address) => {
    setSelectedAddress(address);
  };

  const handleAddNewAddress = () => {
    setShowAddressForm(true);
  };

  const handleAddressFormSubmit = async (addressData: AddressFormData) => {
    try {
      const newAddressData = {
        receiverName: addressData.receiverName,
        phone: addressData.phone,
        province: addressData.province,
        ward: addressData.ward,
        detailAddress: addressData.detailAddress,
        addressLabel: addressData.addressLabel,
        notes: addressData.notes,
        provinceId: addressData.provinceId,
        wardId: addressData.wardId,
        isDefault: addressData.isDefault,
        // Legacy fields for backward compatibility
        zip: '00000',
        country: 'VN',
      };

      const newAddress = await addAddress(newAddressData).unwrap();
      
      dispatch(
        addNotification({
          type: 'success',
          message: 'Thêm địa chỉ mới thành công',
          duration: 3000,
        })
      );

      // Auto-select the new address
      handleAddressSelect(newAddress);
      setShowAddressForm(false);
    } catch (error: any) {
      console.error('Add address error:', error);
      dispatch(
        addNotification({
          type: 'error',
          message: error.data?.message || 'Không thể thêm địa chỉ. Vui lòng thử lại.',
          duration: 5000,
        })
      );
    }
  };


  // Handle creating order for Stripe payment
  const handleStripeOrderCreation = async () => {
    const order = await handleCreateOrder();
    if (order) {
      setCurrentOrder(order);
    }
  };

  // Handle creating order for SePay QR payment
  const handleSepayOrderCreation = async () => {
    const order = await handleCreateOrder();
    if (order) {
      setCurrentOrder(order);
    }
  };

  // Handle creating order for COD payment
  const handleCodOrderCreation = async () => {
    console.log('💰 Processing COD order...');
    console.log('🔍 COD DEBUG - isBuyNow:', isBuyNow);
    console.log('🔍 COD DEBUG - displayItems length:', displayItems.length);
    console.log('🔍 COD DEBUG - URL search:', window.location.search);
    
    // Debug authentication state
    const token = localStorage.getItem('token');
    console.log('🔑 Auth Debug:', {
      hasToken: !!token,
      tokenLength: token?.length,
      isAuthenticated,
      hasUser: !!user,
      userId: user?.id
    });

    // Check token validity before proceeding
    if (!token) {
      console.log('❌ No token found, redirecting to login');
      dispatch(addNotification({
        type: 'error',
        message: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
        duration: 5000,
      }));
      navigate('/login');
      return;
    }

    try {
      const order = await handleCreateOrder();
      console.log('✅ COD order created:', order);
      if (order) {
        dispatch(
          addNotification({
            type: 'success',
            message: t('checkout.cod.orderCreatedSuccess'),
            duration: 5000,
          })
        );
        dispatch(clearCart());
        dispatch(cartApi.util.invalidateTags(['CartCount']));
        
        navigate('/orders');
      } else {
        console.log('❌ COD order creation returned null');
      }
    } catch (error) {
      console.error('❌ COD order creation failed:', error);
      dispatch(
        addNotification({
          type: 'error',
          message: 'Không thể tạo đơn hàng. Vui lòng thử lại.',
          duration: 5000,
        })
      );
    }
  };

  // Handle form submission for non-Stripe payments
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('🚀 HandleSubmit called:', {
      paymentMethod: formData.paymentMethod,
      user: !!user,
      isAuthenticated,
      selectedAddress: !!selectedAddress
    });

    // Check authentication first
    if (!user || !isAuthenticated) {
      console.log('❌ User not authenticated');
      dispatch(
        addNotification({
          type: 'error',
          message: 'Vui lòng đăng nhập để tiếp tục',
          duration: 3000,
        })
      );
      navigate('/login');
      return;
    }

    if (formData.paymentMethod === 'stripe') {
      // For Stripe, create order first
      await handleStripeOrderCreation();
      return;
    }

    if (formData.paymentMethod === 'sepay_qr') {
      // For SePay QR, create order first
      await handleSepayOrderCreation();
      return;
    }

    // COD is now handled by handleCodOrderCreation, not by form submit

    // For other payment methods, handle differently
    const order = await handleCreateOrder();
    if (order) {
      dispatch(
        addNotification({
          type: 'success',
          message: t('checkout.success.message'),
          duration: 5000,
        })
      );
      dispatch(clearCart());

      // Refetch cart count to update header badge
      dispatch(cartApi.util.invalidateTags(['Cart', 'CartCount']));

      navigate('/orders');
    }
  };

  // Trạng thái loading cho giỏ hàng
  const [isCartLoading, setIsCartLoading] = useState(true);

  // Kiểm tra giỏ hàng sau khi đã khởi tạo
  useEffect(() => {
    // Kiểm tra xem URL có chứa tham số
    const searchParams = new URLSearchParams(window.location.search);
    const isBuyNow = searchParams.get('buyNow') === 'true';
    const repayOrderId =
      searchParams.get('repayOrder') || searchParams.get('orderId');

    // Kiểm tra xem người dùng vừa thực hiện hành động "Mua ngay" hay không
    const isBuyNowAction = sessionStorage.getItem('buyNowAction') === 'true';

    // Đặt một timeout dài hơn để đảm bảo giỏ hàng đã được khởi tạo và API đã cập nhật
    const timer = setTimeout(() => {
      setIsCartLoading(false);

      // Nếu người dùng vừa thực hiện hành động "Mua ngay" hoặc đang thanh toán lại đơn hàng, không chuyển hướng
      if (isBuyNow || isBuyNowAction || repayOrderId) {
        // Xóa cờ sau khi đã sử dụng
        sessionStorage.removeItem('buyNowAction');

        // Nếu có thông tin sản phẩm mua ngay trong sessionStorage, thêm vào giỏ hàng
        const buyNowItemStr = sessionStorage.getItem('buyNowItem');
        if (buyNowItemStr) {
          try {
            const buyNowItem = JSON.parse(buyNowItemStr);
            // Thêm sản phẩm vào giỏ hàng nếu chưa có
            dispatch(addItem(buyNowItem));
            // Xóa thông tin sản phẩm sau khi đã sử dụng
            sessionStorage.removeItem('buyNowItem');
          } catch (error) {
            console.error('Error parsing buyNowItem:', error);
          }
        }

        return;
      }

      // Kiểm tra cả serverCartCount và displayItems trong Redux store  
      // Chỉ chuyển hướng nếu cả hai đều trống, không phải đang thanh toán lại đơn hàng, và không có cart merge đang diễn ra
      const isCartMerging = localStorage.getItem('cartItems') && localStorage.getItem('cartItems') !== '[]';
      console.log('🛒 CHECKOUT useEffect 2 check:', { 
        serverCartCount, 
        displayItemsLength: displayItems?.length, 
        repayOrderId, 
        justLoggedIn,
        isCartMerging
      });
      
      if (
        serverCartCount === 0 &&
        (!displayItems || displayItems.length === 0) &&
        !repayOrderId &&
        !justLoggedIn &&
        !isCartMerging
      ) {
        console.log('🛒 CHECKOUT: useEffect 2 redirecting to shop - server cart empty');
        // Xóa dữ liệu giỏ hàng trong localStorage để đảm bảo không có dữ liệu cũ
        localStorage.removeItem('cartItems');

        // Cập nhật state Redux
        dispatch(initializeCart());

        // Chuyển hướng về trang shop
        navigate('/shop');
        dispatch(
          addNotification({
            type: 'info',
            message: t('checkout.emptyCart.redirectMessage'),
          })
        );
      }
    }, 2000); // Tăng thời gian chờ để đảm bảo cart merge hoàn thành

    return () => clearTimeout(timer);
  }, [items, serverCartCount, navigate, dispatch, t, justLoggedIn]);

  // Hiển thị loading trong khi kiểm tra giỏ hàng
  if (isCartLoading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
        <p className="text-neutral-600 dark:text-neutral-400">
          {t('common.loading')}
        </p>
      </div>
    );
  }

  // Không cần kiểm tra giỏ hàng trống ở đây nữa vì đã chuyển hướng trong useEffect

  // Kiểm tra xem có phải đang thanh toán lại đơn hàng không
  const isRepayingOrder = currentOrder && currentOrder.isRepay;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-neutral-800 dark:text-neutral-100 mb-8">
        {isRepayingOrder ? t('checkout.repayTitle') : t('checkout.title')}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column - Forms */}
        <div className="space-y-8">
          {/* Shipping Address - Ẩn khi thanh toán lại */}
          {!isRepayingOrder && (
            <div className="space-y-6">
              {/* Address Selection */}
              {!showAddressForm && (
                <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-neutral-800 dark:text-neutral-100">
                      {t('checkout.shippingAddress')}
                    </h2>
                  </div>

                  <AddressSelector
                    selectedAddressId={selectedAddress?.id}
                    onAddressSelect={handleAddressSelect}
                    onAddNewAddress={handleAddNewAddress}
                    disabled={isProcessing}
                  />
                </div>
              )}

              {/* Add Address Form */}
              {showAddressForm && (
                <AddressForm
                  onSubmit={handleAddressFormSubmit}
                  onCancel={() => setShowAddressForm(false)}
                  isLoading={isAddingAddress}
                  mode="create"
                />
              )}
            </div>
          )}

          {/* Voucher Input - Moved above Shipping Method */}
          {!isRepayingOrder && (
            <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-6">
              <VoucherInput
                orderValue={subtotal}
                shippingCost={shippingCost}
                onVoucherApplied={handleVoucherApplied}
                onVoucherRemoved={handleVoucherRemoved}
                appliedVoucher={appliedVoucher}
                disabled={isProcessing}
              />
            </div>
          )}

          {/* Shipping Method - Ẩn khi thanh toán lại */}
          {!isRepayingOrder && (
            <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-neutral-800 dark:text-neutral-100 mb-6">
                {t('checkout.shippingMethod.title')}
              </h2>

              <div className="space-y-3">
                {shippingMethods.map((method) => (
                  <label
                    key={method.value}
                    className="flex items-center p-3 border border-neutral-200 dark:border-neutral-700 rounded-lg cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-700"
                  >
                    <input
                      type="radio"
                      name="shippingMethod"
                      value={method.value}
                      checked={formData.shippingMethod === method.value}
                      onChange={(e) =>
                        handleInputChange('shippingMethod', e.target.value)
                      }
                      className="mr-3"
                    />
                    <div className="flex-grow">
                      <div className="font-medium text-neutral-800 dark:text-neutral-100">
                        {method.label}
                      </div>
                    </div>
                    <div className="font-semibold text-neutral-800 dark:text-neutral-100">
                      {method.price === 0
                        ? t('checkout.shippingMethod.freeLabel')
                        : formatPrice(method.price)}
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Payment Method */}
          <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-neutral-800 dark:text-neutral-100 mb-6">
              {isRepayingOrder
                ? t('checkout.repaymentMethod.title')
                : t('checkout.paymentMethod.title')}
            </h2>

            <div className="space-y-3 mb-6">
              {paymentMethods.map((method) => (
                <label
                  key={method.value}
                  className="flex items-center p-3 border border-neutral-200 dark:border-neutral-700 rounded-lg cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-700"
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.value}
                    checked={formData.paymentMethod === method.value}
                    onChange={(e) =>
                      handleInputChange('paymentMethod', e.target.value)
                    }
                    className="mr-3"
                  />
                  <div className="font-medium text-neutral-800 dark:text-neutral-100">
                    {method.label}
                  </div>
                </label>
              ))}
            </div>

            {/* COD Information */}
            {formData.paymentMethod === 'cod' && (
              <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-green-800 dark:text-green-200 mb-2">
                      {t('checkout.cod.title') || 'Thanh toán khi nhận hàng (COD)'}
                    </h4>
                    <ul className="text-sm text-green-700 dark:text-green-300 space-y-1">
                      <li>• {t('checkout.cod.info1') || 'Bạn sẽ thanh toán trực tiếp cho nhân viên giao hàng'}</li>
                      <li>• {t('checkout.cod.info3') || 'Vui lòng chuẩn bị đúng số tiền để thuận tiện cho việc giao hàng'}</li>
                      <li>• {t('checkout.cod.info4') || 'Có thể kiểm tra hàng trước khi thanh toán'}</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Other payment methods info */}
            {/* PayPal section removed */}

          </div>

          {/* Order Notes */}
          <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-neutral-800 dark:text-neutral-100 mb-4">
              {t('checkout.orderNotes.title')}
            </h2>
            <textarea
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              placeholder={t('checkout.orderNotes.placeholder')}
              className="w-full p-3 border border-neutral-200 dark:border-neutral-700 rounded-lg bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-100"
              rows={3}
            />
          </div>
        </div>

        {/* Right Column - Order Summary */}
        <div className="space-y-6">
          {/* Order Summary */}
          <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-6 sticky top-4">
            <h2 className="text-xl font-semibold text-neutral-800 dark:text-neutral-100 mb-6">
              {t('checkout.orderSummary.title')}
            </h2>

            {/* Cart Items or Repay Order */}
            {isRepayingOrder ? (
              <div className="space-y-4 mb-6">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="text-blue-800 dark:text-blue-200">
                    <div className="font-semibold mb-2">
                      {t('checkout.repayOrder.title')}
                    </div>
                    <div className="text-sm mb-1">
                      {t('checkout.repayOrder.id')}: {currentOrder.id}
                    </div>
                    <div className="text-lg font-semibold">
                      {t('checkout.repayOrder.amount')}:{' '}
                      {formatPrice(currentOrder.total)}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4 mb-6">
                {displayItems.map((item) => (
                  <CartItem
                    key={`${item.id}-${item.variantId || 'default'}`}
                    item={item}
                    readonly
                  />
                ))}
              </div>
            )}

            {/* Warranty Summary */}
            {!isRepayingOrder && (() => {
              // Calculate warranty totals from cart items
              const warrantyItems = items.flatMap(item => 
                (item.warrantyPackages || []).map(warranty => ({
                  ...warranty,
                  productName: item.name,
                  quantity: item.quantity,
                  totalPrice: warranty.price * item.quantity
                }))
              );
              
              const totalWarrantyPrice = warrantyItems.reduce(
                (sum, warranty) => sum + warranty.totalPrice, 
                0
              );

              if (warrantyItems.length > 0) {
                return (
                  <div className="border-t border-neutral-200 dark:border-neutral-700 pt-4 mb-4">
                    <h3 className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                      Gói bảo hành đã chọn
                    </h3>
                    <div className="space-y-2">
                      {warrantyItems.map((warranty, index) => (
                        <div key={`${warranty.id}-${index}`} className="flex justify-between items-start text-sm">
                          <div className="flex-1">
                            <div className="text-neutral-600 dark:text-neutral-400">
                              {warranty.name} ({warranty.durationMonths} tháng)
                            </div>
                            <div className="text-xs text-neutral-500 dark:text-neutral-500">
                              cho {warranty.productName} x{warranty.quantity}
                            </div>
                          </div>
                          <div className="text-neutral-800 dark:text-neutral-200 font-medium">
                            {formatPrice(warranty.totalPrice)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }
              return null;
            })()}

            {/* Totals */}
            <div className="border-t border-neutral-200 dark:border-neutral-700 pt-4 space-y-2">
              {!isRepayingOrder ? (
                <>
                  <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                    <span>{t('checkout.orderSummary.subtotal')}</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                    <span>{t('checkout.orderSummary.shipping')}</span>
                    <span>
                      {shippingCost === 0
                        ? t('checkout.orderSummary.freeShipping')
                        : formatPrice(shippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                    <span>{t('checkout.orderSummary.tax')}</span>
                    <span>{formatPrice(tax)}</span>
                  </div>
                  
                  {/* Voucher Discount */}
                  {appliedVoucher && (
                    <div className="flex justify-between text-green-600 dark:text-green-400">
                      <span className="flex items-center space-x-1">
                        <span>🎫</span>
                        <span>Voucher {appliedVoucher.code}</span>
                      </span>
                      <span>-{formatPrice(voucherDiscount)}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between text-lg font-semibold text-neutral-800 dark:text-neutral-100 pt-2 border-t border-neutral-200 dark:border-neutral-700">
                    <span>{t('checkout.orderSummary.total')}</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-lg font-semibold text-neutral-800 dark:text-neutral-100">
                  <span>{t('checkout.orderSummary.total')}</span>
                  <span>{formatPrice(currentOrder.total)}</span>
                </div>
              )}
            </div>


            {/* Create Order Button for SePay QR */}
            {formData.paymentMethod === 'sepay_qr' && !currentOrder && (
              <PremiumButton
                variant="primary"
                size="large"
                iconType="qr-code"
                isProcessing={isProcessing}
                processingText="Đang tạo đơn hàng..."
                onClick={handleSepayOrderCreation}
                className="w-full mt-6 h-14 text-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                {t('checkout.createSepayOrder') || 'Tạo đơn hàng và nhận QR Code'}
              </PremiumButton>
            )}

            {/* Place Order Button for COD */}
            {formData.paymentMethod === 'cod' && (
              <PremiumButton
                variant="primary"
                size="large"
                iconType="check"
                isProcessing={isProcessing}
                processingText="Đang đặt hàng..."
                onClick={handleCodOrderCreation}
                className="w-full mt-6 h-14 text-lg font-semibold bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
              >
                {t('checkout.cod.placeOrder') || 'Đặt hàng (Thanh toán khi nhận hàng)'}
              </PremiumButton>
            )}

            {/* Create Order Button (for Stripe) */}
            {formData.paymentMethod === 'stripe' && !currentOrder && (
              <PremiumButton
                variant="primary"
                size="large"
                iconType="arrow-right"
                isProcessing={isProcessing}
                processingText="Processing..."
                onClick={handleStripeOrderCreation}
                className="w-full mt-6 h-14 text-lg font-semibold"
              >
                {t('checkout.continueToPayment')}
              </PremiumButton>
            )}

            {/* Stripe Payment Form */}
            {formData.paymentMethod === 'stripe' && currentOrder && (
              <div className="mt-6">
                <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="text-blue-800 dark:text-blue-200">
                    <div className="font-semibold">
                      {currentOrder.isRepay
                        ? 'Thanh toán lại đơn hàng'
                        : 'Order Created Successfully!'}
                    </div>
                    {currentOrder.number && (
                      <div className="text-sm">
                        Order #{currentOrder.number}
                      </div>
                    )}
                    <div className="text-sm">
                      Please complete your payment below.
                    </div>
                  </div>
                </div>
                <StripePaymentForm
                  amount={parseFloat(currentOrder.total) / 25000} // Convert VND to USD (approximate rate)
                  currency="usd"
                  orderId={currentOrder.id}
                  onSuccess={handlePaymentSuccess}
                  onError={handlePaymentError}
                  onProcessing={handlePaymentProcessing}
                />
              </div>
            )}

            {/* SePay QR Payment Form */}
            {formData.paymentMethod === 'sepay_qr' && currentOrder && (
              <div className="mt-6">
                <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                  <div className="text-blue-800 dark:text-blue-200">
                    <div className="font-semibold flex items-center">
                      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" />
                      </svg>
                      {currentOrder.isRepay
                        ? 'Thanh toán lại đơn hàng bằng QR Code'
                        : 'Đơn hàng đã tạo thành công!'}
                    </div>
                    {currentOrder.number && (
                      <div className="text-sm">
                        Đơn hàng #{currentOrder.number}
                      </div>
                    )}
                    <div className="text-sm">
                      Quét mã QR bên dưới để thanh toán bằng ngân hàng.
                    </div>
                  </div>
                </div>
                <SepayQRPayment
                  amount={parseFloat(currentOrder.total)}
                  orderId={currentOrder.id}
                  customerName={`${selectedAddress?.receiverName || 'Khách hàng'}`}
                  onSuccess={handlePaymentSuccess}
                  onError={handlePaymentError}
                  onExpired={() => {
                    dispatch(
                      addNotification({
                        type: 'warning',
                        message: 'Mã QR đã hết hạn. Vui lòng tạo lại đơn hàng.',
                        duration: 5000,
                      })
                    );
                    setCurrentOrder(null);
                  }}
                />
              </div>
            )}

            {/* Security Notice */}
            <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="flex items-center text-green-800 dark:text-green-200">
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
                <div>
                  <div className="font-semibold">
                    {t('checkout.securityNotice.title')}
                  </div>
                  <div className="text-sm">
                    {t('checkout.securityNotice.message')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;