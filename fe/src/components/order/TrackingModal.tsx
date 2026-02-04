import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useGetOrderTrackingQuery } from '@/services/orderApi';

interface TrackingStep {
  status: string;
  date: string;
  location: string;
  description: string;
  completed: boolean;
  hasIssue?: boolean;
  issueReason?: string;
  shipperName?: string;
  shipperPhone?: string;
  proofImages?: string[];
}

interface TrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderNumber: string;
  orderInfo?: {
    id: string;
    total: number;
    createdAt: string;
  };
}

const TrackingModal: React.FC<TrackingModalProps> = ({
  isOpen,
  onClose,
  orderNumber,
  orderInfo,
}) => {
  const { t } = useTranslation();

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);
  
  // Fetch tracking data
  const {
    data: trackingResponse,
    isLoading,
    isError,
    error: apiError,
  } = useGetOrderTrackingQuery(orderNumber, {
    skip: !isOpen || !orderNumber,
  });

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

    const shippingCost = parseFloat(order.shippingCost || 0);
    const orderDate = new Date(order.createdAt);
    const shippingInfo = getShippingMethodInfo(shippingCost);

    const estimatedDate = new Date(orderDate);
    estimatedDate.setDate(orderDate.getDate() + shippingInfo.days);
    return estimatedDate.toLocaleDateString();
  };

  // Convert tracking steps from API to UI format
  const convertTrackingSteps = (trackingSteps: any[]): TrackingStep[] => {
    if (!trackingSteps || trackingSteps.length === 0) return [];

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

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={(e) => {
        // Close modal when clicking on overlay (but not on modal content)
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-neutral-200 dark:border-neutral-700 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-primary-600 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4-8-4m16 0v10l-8 4-8-4V7" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
                {t('trackOrder.title')}
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                {t('trackOrder.orderInfo.orderNumber', { number: orderNumber })}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-full transition-all duration-200"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="flex items-center space-x-2">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>{t('trackOrder.searching')}</span>
              </div>
            </div>
          )}

          {(isError || apiError) && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-xl flex items-center space-x-3">
              <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <span>{t('trackOrder.error.notFound')}</span>
            </div>
          )}

          {trackingResponse?.data && (
            <div className="space-y-8">
              {/* Order Header */}
              <div className="bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 rounded-xl p-6 border border-primary-200 dark:border-primary-700">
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

              {/* Tracking Steps Timeline */}
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-neutral-900 dark:text-white mb-6">
                  {t('trackOrder.trackingProgress')}
                </h3>
                
                {convertTrackingSteps(trackingResponse.data.trackingSteps).map((step, index, steps) => (
                  <div key={index} className="flex space-x-4">
                    {/* Timeline line and dot */}
                    <div className="flex flex-col items-center">
                      <div className={`w-4 h-4 rounded-full border-2 ${
                        step.completed
                          ? 'bg-green-500 border-green-500'
                          : index === 0
                          ? 'bg-primary-500 border-primary-500'
                          : 'bg-neutral-200 dark:bg-neutral-700 border-neutral-300 dark:border-neutral-600'
                      }`} />
                      {index < steps.length - 1 && (
                        <div className={`w-0.5 h-12 mt-2 ${
                          step.completed
                            ? 'bg-green-500'
                            : 'bg-neutral-200 dark:bg-neutral-700'
                        }`} />
                      )}
                    </div>
                    
                    {/* Step content */}
                    <div className="flex-1 pb-8">
                      <div className={`rounded-xl p-6 border-2 transition-all duration-200 ${
                        step.completed
                          ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800'
                          : index === 0
                          ? 'bg-primary-50 dark:bg-primary-900/10 border-primary-200 dark:border-primary-800'
                          : 'bg-neutral-50 dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700'
                      }`}>
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h4 className={`text-lg font-semibold ${
                                step.completed
                                  ? 'text-green-900 dark:text-green-100'
                                  : 'text-neutral-900 dark:text-white'
                              }`}>
                                {step.status}
                              </h4>
                              {step.completed && (
                                <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </div>
                            
                            <p className="text-neutral-600 dark:text-neutral-400 mb-3">
                              {step.description}
                            </p>
                            
                            <div className="flex items-center space-x-2 text-sm text-neutral-500 dark:text-neutral-400 mb-2">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              <span>{step.location}</span>
                            </div>
                            
                            {step.shipperName && (
                              <div className="flex items-center space-x-2 text-sm text-neutral-500 dark:text-neutral-400 mb-2">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                <span>Shipper: {step.shipperName}</span>
                                {step.shipperPhone && (
                                  <span>({step.shipperPhone})</span>
                                )}
                              </div>
                            )}
                            
                            {step.hasIssue && step.issueReason && (
                              <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                <div className="flex items-center space-x-2">
                                  <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                  </svg>
                                  <span className="text-red-700 dark:text-red-400 font-medium">
                                    Vấn đề: {step.issueReason}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                          
                          <div className="text-right">
                            <span className={`text-sm font-medium ${
                              step.completed
                                ? 'text-green-600 dark:text-green-400'
                                : 'text-neutral-500 dark:text-neutral-400'
                            }`}>
                              {step.date}
                            </span>
                          </div>
                        </div>
                        
                        {/* Proof images */}
                        {step.proofImages && step.proofImages.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-700">
                            <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                              Hình ảnh chứng minh:
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {step.proofImages.map((imageUrl, imgIndex) => (
                                <img
                                  key={imgIndex}
                                  src={imageUrl}
                                  alt={`Proof ${imgIndex + 1}`}
                                  className="w-20 h-20 object-cover rounded-lg border border-neutral-200 dark:border-neutral-600"
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrackingModal;