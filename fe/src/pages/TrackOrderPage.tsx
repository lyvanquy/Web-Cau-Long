import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Button from '@/components/common/Button';
import { useGetOrderTrackingQuery } from '@/services/orderApi';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { api } from '@/services/api';

interface TrackingStep {
  status: string;
  date: string;
  location: string;
  description: string;
  completed: boolean;
}

interface TrackingResult {
  orderNumber: string;
  trackingNumber: string;
  carrier: string;
  estimatedDelivery: string;
  currentStatus: string;
  steps: TrackingStep[];
}

const TrackOrderPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState('');
  const [shouldTrack, setShouldTrack] = useState(false);
  const [error, setError] = useState('');
  
  const { user } = useSelector((state: RootState) => state.auth);

  // Function to get shipping method info based on shipping cost
  const getShippingMethodInfo = (shippingCost: number) => {
    if (shippingCost >= 50000) {
      return {
        name: 'Giao hàng nhanh (1-2 ngày làm việc)',
        days: 2
      };
    } else if (shippingCost >= 30000) {
      return {
        name: 'Giao hàng tiêu chuẩn (3-5 ngày làm việc)', 
        days: 4
      };
    } else if (shippingCost === 0) {
      return {
        name: 'Giao hàng miễn phí (5-7 ngày làm việc)',
        days: 6
      };
    }
    return {
      name: 'Giao hàng tiêu chuẩn (3-5 ngày làm việc)',
      days: 4
    };
  };

  // Function to calculate estimated delivery based on shipping cost
  const getEstimatedDelivery = (order: any) => {
    if (order.estimatedDelivery) {
      return new Date(order.estimatedDelivery).toLocaleDateString();
    }

    // Calculate based on shipping cost if estimatedDelivery is not set
    const shippingCost = parseFloat(order.shippingCost || 0);
    const orderDate = new Date(order.createdAt);
    const shippingInfo = getShippingMethodInfo(shippingCost);

    const estimatedDate = new Date(orderDate);
    estimatedDate.setDate(orderDate.getDate() + shippingInfo.days);
    return estimatedDate.toLocaleDateString();
  };

  // Auto-fill order number from URL parameter and start tracking
  useEffect(() => {
    const orderNumberFromUrl = searchParams.get('orderNumber');
    if (orderNumberFromUrl) {
      setOrderNumber(orderNumberFromUrl);
      setShouldTrack(true);
    }
  }, [searchParams]);
  
  // Fetch order tracking when shouldTrack is true
  const {
    data: trackingResponse,
    isLoading,
    isError,
    error: apiError,
    refetch,
  } = useGetOrderTrackingQuery(orderNumber, {
    skip: !shouldTrack || !orderNumber,
  });

  // Convert tracking steps from API to UI format
  const convertTrackingSteps = (trackingSteps: any[]): TrackingStep[] => {

    return [...trackingSteps] // Tạo bản copy của mảng
      .sort((a, b) => a.stepNumber - b.stepNumber) // Sắp xếp theo stepNumber
      .map((step: any) => ({
      status: t(`trackOrder.steps.${step.stepName}`) || step.stepName,
      date: step.status === 'completed' && step.completedAt 
        ? new Date(step.completedAt).toLocaleString()
        : step.status === 'pending' 
          ? t('trackOrder.stepStatus.pending')
          : new Date(step.updatedAt).toLocaleString(),
      location: step.detail?.location || t('trackOrder.updating'),
      description: step.detail?.description || t(`trackOrder.stepDescriptions.${step.stepName}`) || t('trackOrder.updating'),
      completed: step.status === 'completed',
      hasIssue: step.detail?.hasIssue || false,
      issueReason: step.detail?.issueReason,
      shipperName: step.detail?.shipperName,
      shipperPhone: step.detail?.shipperPhone,
      proofImages: step.detail?.proofImages || []
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!orderNumber.trim()) {
      setError('Vui lòng nhập mã đơn hàng.');
      return;
    }

    setShouldTrack(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-neutral-900 dark:to-neutral-800">
      <div className="container mx-auto px-4 py-16">
        {/* Hero section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-neutral-900 dark:text-white mb-6 bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-400 dark:to-primary-500 bg-clip-text text-transparent">
            {t('trackOrder.title')}
          </h1>
          <p className="text-xl text-neutral-600 dark:text-neutral-400 max-w-3xl mx-auto leading-relaxed">
            {t('trackOrder.pageDescription')}
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {!shouldTrack || !trackingResponse?.data ? (
            <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-xl border border-neutral-200 dark:border-neutral-700 p-8 backdrop-blur-sm">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full mb-4">
                <svg
                  className="w-8 h-8 text-primary-600 dark:text-primary-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
              <h2 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2">
                {t('trackOrder.searchTitle')}
              </h2>
              <p className="text-neutral-600 dark:text-neutral-400">
                {t('trackOrder.searchSubtitle')}
              </p>
            </div>

            {(error || (isError && apiError)) && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-xl flex items-center space-x-3">
                <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <span>{error || t('trackOrder.error.notFound')}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label
                  htmlFor="orderNumber"
                  className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300"
                >
                  {t('trackOrder.orderNumberLabel')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="w-5 h-5 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    id="orderNumber"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder={t('trackOrder.orderNumberPlaceholder')}
                    required
                    className="w-full pl-12 pr-4 py-4 text-lg rounded-xl border-2 border-neutral-200 dark:border-neutral-600 bg-neutral-50 dark:bg-neutral-700 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
                  />
                </div>
                <p className="text-sm text-neutral-500 dark:text-neutral-400 flex items-center space-x-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Mã đơn hàng có thể tìm thấy trong email xác nhận hoặc trang đơn hàng của bạn</span>
                </p>
              </div>

              <div className="pt-4">
                <Button 
                  type="submit" 
                  variant="primary" 
                  disabled={isLoading}
                  className="w-full py-4 text-lg font-semibold rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 transform hover:scale-[1.02] transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>{t('trackOrder.searching')}</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <span>{t('trackOrder.searchButton')}</span>
                    </div>
                  )}
                </Button>
              </div>
            </form>
            </div>
          ) : shouldTrack && trackingResponse?.data ? (
            <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-xl border border-neutral-200 dark:border-neutral-700 p-8 backdrop-blur-sm">
            {/* Order Header */}
            <div className="bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 rounded-xl p-6 mb-8 border border-primary-200 dark:border-primary-700">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                <div className="space-y-4 flex-1">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
                      <svg className="w-6 h-6 text-primary-600 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
                        {t('trackOrder.orderInfo.orderNumber', { number: trackingResponse.data.order.number })}
                      </h2>
                      <p className="text-sm text-neutral-600 dark:text-neutral-400">
                        {t('trackOrder.orderInfo.placedOn', { date: new Date(trackingResponse.data.order.createdAt).toLocaleDateString() })}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    {/* Chỉ hiển thị mã vận đơn khi thực sự có */}
                    {trackingResponse.data.order.trackingNumber && (
                      <div className="flex items-center space-x-2 text-sm">
                        <svg className="w-4 h-4 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4-8-4m16 0v10l-8 4-8-4V7" />
                        </svg>
                        <span className="text-neutral-600 dark:text-neutral-400">{t('trackOrder.orderInfo.trackingNumber')}:</span>
                        <span className="font-medium text-neutral-900 dark:text-white">
                          {trackingResponse.data.order.trackingNumber}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center space-x-2 text-sm">
                      <svg className="w-4 h-4 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2v0M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                      </svg>
                      <span className="text-neutral-600 dark:text-neutral-400">{t('trackOrder.orderInfo.shippingProvider')}:</span>
                      <span className="font-medium text-neutral-900 dark:text-white">
                        {getShippingMethodInfo(parseFloat(trackingResponse.data.order.shippingCost || 0)).name}
                      </span>
                    </div>
                  </div>

                  {/* Product Images Section */}
                  {trackingResponse.data.order.items && trackingResponse.data.order.items.length > 0 && (
                    <div className="mt-4">
                      <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-3">
                        Sản phẩm trong đơn hàng:
                      </h3>
                      <div className="flex flex-wrap gap-3">
                        {trackingResponse.data.order.items.map((item: any, index: number) => (
                          <div key={item.id || index} className="flex items-center space-x-3 bg-white dark:bg-neutral-700 rounded-lg p-3 border border-neutral-200 dark:border-neutral-600">
                            <div className="w-12 h-12 bg-neutral-100 dark:bg-neutral-600 rounded-lg overflow-hidden flex-shrink-0">
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                    target.nextElementSibling!.style.display = 'flex';
                                  }}
                                />
                              ) : null}
                              <div 
                                className="w-full h-full flex items-center justify-center text-neutral-400 dark:text-neutral-500"
                                style={{ display: item.image ? 'none' : 'flex' }}
                              >
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                              </div>
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-neutral-900 dark:text-white truncate" title={item.name}>
                                {item.name}
                              </p>
                              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                SL: {item.quantity} × {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="text-center lg:text-right space-y-2 lg:min-w-[200px]">
                  <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${
                    trackingResponse.data.order.status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                     trackingResponse.data.order.status === 'processing' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                     trackingResponse.data.order.status === 'shipped' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400' :
                     trackingResponse.data.order.status === 'delivered' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                     trackingResponse.data.order.status === 'cancelled' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' : 'bg-neutral-100 text-neutral-800 dark:bg-neutral-900/30 dark:text-neutral-400'
                  }`}>
                    {t(`trackOrder.status.${trackingResponse.data.order.status}`) || trackingResponse.data.order.status}
                  </div>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                    {t('trackOrder.orderInfo.estimatedDelivery')}
                  </p>
                  <p className="text-lg font-semibold text-neutral-900 dark:text-white">
                    {getEstimatedDelivery(trackingResponse.data.order)}
                  </p>
                </div>
              </div>
            </div>

            {/* Tracking timeline */}
            <div className="relative">
              {convertTrackingSteps(trackingResponse.data.trackingSteps).map((step, index) => (
                <div key={index} className="mb-8 relative">
                  {/* Vertical line connecting steps */}
                  {index < convertTrackingSteps(trackingResponse.data.trackingSteps).length - 1 && (
                    <div
                      className={`absolute left-4 top-8 w-0.5 h-full -ml-px ${
                        step.completed &&
                        convertTrackingSteps(trackingResponse.data.trackingSteps)[index + 1].completed
                          ? 'bg-primary-500'
                          : 'bg-neutral-300 dark:bg-neutral-600'
                      }`}
                    ></div>
                  )}

                  <div className="flex items-start">
                    {/* Status circle */}
                    <div
                      className={`relative flex items-center justify-center w-8 h-8 rounded-full ${
                        step.completed
                          ? 'bg-primary-500'
                          : 'bg-neutral-300 dark:bg-neutral-600'
                      } flex-shrink-0 mr-4`}
                    >
                      {step.completed && (
                        <svg
                          className="w-4 h-4 text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          ></path>
                        </svg>
                      )}
                    </div>

                    {/* Step details */}
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline mb-1">
                        <h3
                          className={`font-semibold ${
                            step.completed
                              ? 'text-neutral-900 dark:text-white'
                              : 'text-neutral-500 dark:text-neutral-400'
                          }`}
                        >
                          {step.status}
                        </h3>
                        <span
                          className={`text-sm ${
                            step.completed
                              ? 'text-neutral-600 dark:text-neutral-400'
                              : 'text-neutral-500 dark:text-neutral-500'
                          }`}
                        >
                          {step.date}
                        </span>
                      </div>
                      <p
                        className={`text-sm ${
                          step.completed
                            ? 'text-neutral-600 dark:text-neutral-400'
                            : 'text-neutral-500 dark:text-neutral-500'
                        }`}
                      >
                        {step.location}
                      </p>
                      <p
                        className={`mt-1 text-sm ${
                          step.completed
                            ? 'text-neutral-600 dark:text-neutral-400'
                            : 'text-neutral-500 dark:text-neutral-500'
                        }`}
                      >
                        {step.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-700">
              <div className="flex flex-col sm:flex-row justify-between items-center">
                <button
                  onClick={() => {
                    setShouldTrack(false);
                    setOrderNumber('');
                    setError('');
                    // Clear the RTK Query cache for this endpoint
                    dispatch(api.util.invalidateTags(['Order']));
                  }}
                  className="mb-4 sm:mb-0 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                >
                  {t('trackOrder.actions.trackAnother')}
                </button>
                <div className="flex space-x-4">
                  <Button variant="outline" onClick={() => navigate('/contact')}>{t('trackOrder.actions.contactSupport')}</Button>
                  <Button variant="primary" onClick={() => navigate('/orders')}>{t('trackOrder.actions.viewOrderDetails')}</Button>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  </div>
  );
};

export default TrackOrderPage;
