import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, message, Spin, QRCode, Divider, Steps, Card, Alert } from 'antd';
import {
  BankOutlined,
  QrcodeOutlined,
  CheckCircleOutlined,
  CopyOutlined,
  ReloadOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';

interface SepayPaymentInfo {
  qrUrl: string;
  bankAccount: string;
  bankName: string;
  accountHolder: string;
  amount: number;
  description: string;
  orderId: string;
  paymentMethod: string;
  instructions: string[];
  manualTransferInfo: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    amount: string;
    description: string;
  };
  expiresAt: string;
}

interface SepayQRPaymentProps {
  amount: number;
  orderId: string;
  customerName?: string;
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
  onExpired?: () => void;
}

const SepayQRPayment: React.FC<SepayQRPaymentProps> = ({
  amount,
  orderId,
  customerName,
  onSuccess,
  onError,
  onExpired
}) => {
  const { t } = useTranslation();
  const [paymentInfo, setPaymentInfo] = useState<SepayPaymentInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [expired, setExpired] = useState(false);
  const [pollingEnabled, setPollingEnabled] = useState(true);

  // Tạo thông tin thanh toán
  useEffect(() => {
    const createPayment = async () => {
      try {
        setLoading(true);
        
        const response = await fetch(`${import.meta.env.VITE_API_URL}/payment/sepay/create-payment`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            amount,
            orderId,
            customerName
          })
        });

        if (!response.ok) {
          throw new Error('Không thể tạo thông tin thanh toán');
        }

        const data = await response.json();
        setPaymentInfo(data.data);
        
        // Tính thời gian hết hạn
        const expiresAt = new Date(data.data.expiresAt);
        const now = new Date();
        setTimeRemaining(Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / 1000)));
        
        // Bắt đầu auto-polling sau khi tạo payment thành công
        setPollingEnabled(true);
        
      } catch (error) {
        console.error('Error creating SePay payment:', error);
        onError?.(error instanceof Error ? error.message : 'Lỗi tạo thanh toán');
      } finally {
        setLoading(false);
      }
    };

    if (amount > 0 && orderId) {
      createPayment();
    }
  }, [amount, orderId, customerName, onError]);

  // Đếm ngược thời gian
  useEffect(() => {
    if (timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        const newTime = prev - 1;
        if (newTime <= 0) {
          setExpired(true);
          onExpired?.();
        }
        return Math.max(0, newTime);
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, onExpired]);

  // Auto-polling kiểm tra trạng thái thanh toán
  useEffect(() => {
    // Không poll nếu:
    // - Không có orderId
    // - Đã thanh toán thành công (currentStep >= 2)
    // - Đã hết hạn
    // - Polling bị tắt
    if (!orderId || currentStep >= 2 || expired || !pollingEnabled) {
      return;
    }

    console.log('🔄 Starting auto-polling for payment status...');
    
    const pollInterval = setInterval(async () => {
      console.log('🔍 Auto-checking payment status...');
      await checkPaymentStatus();
    }, 8000); // Check mỗi 8 giây để không spam API

    return () => {
      console.log('🛑 Stopping auto-polling');
      clearInterval(pollInterval);
    };
  }, [orderId, currentStep, expired, pollingEnabled]);

  // Kiểm tra trạng thái thanh toán
  const checkPaymentStatus = async () => {
    if (!orderId) {
      console.warn('❌ No orderId provided for payment status check');
      return;
    }

    console.log('🔍 Checking payment status for order:', orderId);

    try {
      setChecking(true);
      
      const apiUrl = `${import.meta.env.VITE_API_URL}/payment/sepay/status/${orderId}`;
      const token = localStorage.getItem('token');
      
      console.log('📞 API Call:', apiUrl);
      console.log('🔑 Token:', token ? 'Present' : 'Missing');
      
      const response = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('📡 Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API Error:', response.status, errorText);
        throw new Error(`Không thể kiểm tra trạng thái thanh toán (${response.status})`);
      }

      const data = await response.json();
      
      console.log('Payment status check result:', data);
      
      if (data.data.paymentStatus === 'paid') {
        setCurrentStep(2);
        setPollingEnabled(false); // Dừng polling khi đã thành công
        message.success('🎉 Thanh toán thành công! Đơn hàng đang được xử lý.');
        onSuccess?.(data.data);
      } else {
        // Hiển thị thông báo chi tiết về trạng thái hiện tại
        const statusMessages = {
          'pending': 'Đang chờ thanh toán. Vui lòng chuyển khoản theo thông tin bên dưới.',
          'failed': 'Thanh toán thất bại. Vui lòng thử lại.',
          'cancelled': 'Thanh toán đã bị hủy.',
          'processing': 'Đang xử lý thanh toán...'
        };
        
        const statusMessage = statusMessages[data.data.paymentStatus] || 'Chưa nhận được thanh toán';
        
        // Chỉ hiển thị message khi check manual, không hiển thị khi auto-polling
        if (checking) {
          message.info(`📊 Trạng thái: ${statusMessage}`);
        }
        
        console.log(`Payment status: ${data.data.paymentStatus} - ${statusMessage}`);
      }
      
    } catch (error) {
      console.error('Error checking payment status:', error);
      message.error('Lỗi kiểm tra trạng thái thanh toán');
    } finally {
      setChecking(false);
    }
  };

  // Copy text to clipboard
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    message.success(`Đã copy ${label}`);
  };

  // Format thời gian
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Spin size="large" />
        <span className="ml-4 text-lg">Đang tạo mã QR thanh toán...</span>
      </div>
    );
  }

  if (!paymentInfo) {
    return (
      <Alert
        message="Lỗi"
        description="Không thể tạo thông tin thanh toán"
        type="error"
        showIcon
      />
    );
  }

  if (expired) {
    return (
      <Alert
        message="Hết hạn thanh toán"
        description="Mã QR đã hết hạn. Vui lòng tạo lại đơn hàng."
        type="warning"
        showIcon
        action={
          <Button onClick={() => window.location.reload()}>
            Tạo lại
          </Button>
        }
      />
    );
  }

  const steps = [
    {
      title: 'Quét mã QR',
      status: currentStep >= 0 ? 'finish' : 'wait',
      icon: <QrcodeOutlined />
    },
    {
      title: 'Chuyển khoản',
      status: currentStep >= 1 ? 'finish' : 'wait',
      icon: <BankOutlined />
    },
    {
      title: 'Xác nhận',
      status: currentStep >= 2 ? 'finish' : 'wait',
      icon: <CheckCircleOutlined />
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header với thời gian đếm ngược */}
      <Card>
        <div className="text-center">
          <h3 className="text-xl font-semibold mb-2">
            Thanh toán bằng QR Code
          </h3>
          <div className="flex items-center justify-center space-x-4">
            <div className="flex items-center space-x-2 text-orange-600">
              <ClockCircleOutlined />
              <span>Thời gian còn lại: {formatTime(timeRemaining)}</span>
            </div>
            {pollingEnabled && currentStep < 2 && !expired && (
              <div className="flex items-center space-x-2 text-blue-600">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent"></div>
                <span className="text-sm">Đang tự động kiểm tra...</span>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Steps */}
      <Steps current={currentStep} items={steps} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* QR Code */}
        <Card title="Quét mã QR" extra={<QrcodeOutlined />}>
          <div className="text-center space-y-4">
            <img 
              src={paymentInfo.qrUrl}
              alt="QR Code thanh toán SePay"
              className="w-64 h-64 mx-auto border border-gray-200 rounded-lg shadow-md"
              style={{ 
                imageRendering: 'pixelated',
                minWidth: '256px',
                minHeight: '256px'
              }}
              onError={(e) => {
                console.error('Failed to load QR image:', paymentInfo.qrUrl);
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="text-sm text-gray-600">
              Quét mã QR bằng ứng dụng ngân hàng
            </div>
            <div className="space-y-2">
              <Button 
                type="primary" 
                icon={<ReloadOutlined />}
                loading={checking}
                onClick={checkPaymentStatus}
                disabled={currentStep >= 2}
              >
                {currentStep >= 2 ? 'Đã thanh toán' : 'Kiểm tra ngay'}
              </Button>
              {pollingEnabled && currentStep < 2 && (
                <div className="text-xs text-gray-500">
                  Hệ thống tự động kiểm tra mỗi 8 giây
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Thông tin chuyển khoản thủ công */}
        <Card title="Chuyển khoản thủ công" extra={<BankOutlined />}>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-gray-600">Ngân hàng:</label>
              <div className="flex items-center justify-between mt-1">
                <span className="font-semibold">{paymentInfo.manualTransferInfo.bankName}</span>
                <Button 
                  type="text" 
                  size="small"
                  icon={<CopyOutlined />}
                  onClick={() => copyToClipboard(paymentInfo.manualTransferInfo.bankName, 'tên ngân hàng')}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600">Số tài khoản:</label>
              <div className="flex items-center justify-between mt-1">
                <span className="font-mono font-semibold text-lg">
                  {paymentInfo.manualTransferInfo.accountNumber}
                </span>
                <Button 
                  type="text" 
                  size="small"
                  icon={<CopyOutlined />}
                  onClick={() => copyToClipboard(paymentInfo.manualTransferInfo.accountNumber, 'số tài khoản')}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600">Chủ tài khoản:</label>
              <div className="flex items-center justify-between mt-1">
                <span className="font-semibold">{paymentInfo.manualTransferInfo.accountHolder}</span>
                <Button 
                  type="text" 
                  size="small"
                  icon={<CopyOutlined />}
                  onClick={() => copyToClipboard(paymentInfo.manualTransferInfo.accountHolder, 'tên chủ tài khoản')}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600">Số tiền:</label>
              <div className="flex items-center justify-between mt-1">
                <span className="font-semibold text-lg text-red-600">
                  {paymentInfo.manualTransferInfo.amount}
                </span>
                <Button 
                  type="text" 
                  size="small"
                  icon={<CopyOutlined />}
                  onClick={() => copyToClipboard(paymentInfo.amount.toString(), 'số tiền')}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600">Nội dung chuyển khoản:</label>
              <div className="flex items-center justify-between mt-1">
                <span className="font-mono font-semibold text-blue-600">
                  {paymentInfo.manualTransferInfo.description}
                </span>
                <Button 
                  type="text" 
                  size="small"
                  icon={<CopyOutlined />}
                  onClick={() => copyToClipboard(paymentInfo.manualTransferInfo.description, 'nội dung chuyển khoản')}
                />
              </div>
            </div>
          </div>

          <Divider />

          <Alert
            message="Lưu ý quan trọng"
            description="Vui lòng nhập chính xác nội dung chuyển khoản để hệ thống tự động xác nhận thanh toán."
            type="warning"
            showIcon
          />
        </Card>
      </div>

      {/* Hướng dẫn */}
      <Card title="Hướng dẫn thanh toán">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold mb-2">Thanh toán bằng QR:</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              {paymentInfo.instructions.map((instruction, index) => (
                <li key={index}>{instruction}</li>
              ))}
            </ol>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Thanh toán thủ công:</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Mở ứng dụng ngân hàng của bạn</li>
              <li>Chọn chuyển khoản</li>
              <li>Nhập thông tin tài khoản bên trên</li>
              <li>Nhập chính xác nội dung chuyển khoản</li>
              <li>Xác nhận và thực hiện chuyển khoản</li>
            </ol>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SepayQRPayment;