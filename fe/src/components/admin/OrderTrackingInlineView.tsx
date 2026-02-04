import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Spin,
  Alert,
  Typography,
  Card,
  Tag,
  Space,
  Descriptions,
  Modal,
} from 'antd';
import {
  EditOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import Badge from '@/components/common/Badge';
import { formatPrice } from '@/utils/format';
import {
  useGetAllOrdersForTrackingQuery,
  useUpdateTrackingStepMutation,
  useInitializeOrderTrackingMutation,
} from '@/services/trackingApi';
import { toast } from '@/utils/toast';
import PermissionWrapper from '@/components/common/PermissionWrapper';
import type { AdminOrder } from '@/services/adminOrderApi';

const { Title, Text } = Typography;

interface TrackingStep {
  id: string;
  stepNumber: number;
  stepName: string;
  status: string;
  completedAt?: string;
  detail?: TrackingDetail;
}

interface TrackingDetail {
  id?: string;
  location?: string;
  description?: string;
  shipperName?: string;
  shipperPhone?: string;
  proofImages?: string[];
  hasIssue?: boolean;
  issueReason?: string;
  issueType?: string;
}

interface OrderTrackingInlineViewProps {
  order: AdminOrder;
  open: boolean;
  onClose: () => void;
}

const OrderTrackingInlineView: React.FC<OrderTrackingInlineViewProps> = ({
  order,
  open,
  onClose,
}) => {
  const { t } = useTranslation();
  const [selectedStep, setSelectedStep] = useState<TrackingStep | null>(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);

  // Fetch tracking data for this specific order
  const {
    data: trackingResponse,
    isLoading,
    isError,
    refetch,
  } = useGetAllOrdersForTrackingQuery({ page: 1, limit: 50 });

  // Update tracking step mutation
  const [updateTrackingStep, { isLoading: isUpdating }] = useUpdateTrackingStepMutation();

  // Initialize tracking mutation
  const [initializeTracking, { isLoading: isInitializing }] = useInitializeOrderTrackingMutation();

  // Find current order in the tracking response
  const currentOrderWithTracking = trackingResponse?.data.orders?.find(
    (o) => o.id === order.id
  );

  const handleInitializeTracking = async () => {
    try {
      await initializeTracking(order.id).unwrap();
      toast.success('Khởi tạo tracking thành công!');
      refetch();
    } catch (error) {
      console.error('Failed to initialize tracking:', error);
      toast.error('Không thể khởi tạo tracking. Vui lòng thử lại.');
    }
  };

  const stepLabels = {
    preparing: 'Chuẩn bị vận chuyển',
    picked_up: 'Lấy hàng thành công',
    in_transit: 'Đang trên đường giao',
    out_for_delivery: 'Chuẩn bị giao hàng',
    delivered: 'Đã giao thành công'
  };

  const statusLabels = {
    pending: 'Chờ xử lý',
    completed: 'Hoàn thành',
    delayed: 'Chậm trễ',
    failed: 'Thất bại',
    on_hold: 'Tạm hoãn'
  };

  const handleUpdateStep = (step: TrackingStep) => {
    setSelectedStep(step);
    setShowUpdateModal(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('vi-VN');
  };

  const handleCloseUpdateModal = () => {
    setShowUpdateModal(false);
    setSelectedStep(null);
  };

  const handleUpdateSuccess = () => {
    refetch();
    setShowUpdateModal(false);
    setSelectedStep(null);
  };

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <EditOutlined />
          Quản Lý Tracking - Đơn Hàng #{order.number}
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={null}
      width={900}
      styles={{ body: { maxHeight: '70vh', overflowY: 'auto' } }}
      className="orderTrackingModal"
    >
      <div>

      {/* Order Summary Card */}
      <Card 
        style={{ 
          marginBottom: '16px'
        }}
        size="small"
      >
          <Descriptions column={2} size="small">
            <Descriptions.Item label="Khách hàng">
              <Text strong>
                {order.User?.firstName} {order.User?.lastName}
              </Text>
            </Descriptions.Item>
            <Descriptions.Item label="Email">
              {order.User?.email}
            </Descriptions.Item>
            <Descriptions.Item label="Tổng tiền">
              <Text strong style={{ color: '#1890ff', fontSize: '16px' }}>
                {formatPrice(order.total)}
              </Text>
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái đơn hàng">
              <Tag color={order.status === 'pending' ? 'orange' : 'green'}>
                {order.status}
              </Tag>
            </Descriptions.Item>
          </Descriptions>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <Spin size="large" />
          <div style={{ marginTop: '16px' }}>
            <Text>Đang tải dữ liệu tracking...</Text>
          </div>
        </div>
      )}

      {/* Error State */}
      {isError && (
        <Alert
          message="Không thể tải dữ liệu tracking"
          description="Đã xảy ra lỗi khi tải thông tin tracking."
          type="error"
          showIcon
          style={{ marginBottom: '16px' }}
          action={
            <Button size="small" onClick={() => refetch()}>
              <ReloadOutlined /> Thử lại
            </Button>
          }
        />
      )}

      {/* Tracking Content */}
      {!isLoading && !isError && (
          <Card
            title={
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center' 
              }}>
                <span>Trạng Thái Tracking</span>
                {(!currentOrderWithTracking?.trackingSteps || currentOrderWithTracking.trackingSteps.length === 0) && (
                  <PermissionWrapper resource="tracking" action="create">
                    <Button
                      type="primary"
                      onClick={handleInitializeTracking}
                      loading={isInitializing}
                      size="small"
                    >
                      {isInitializing ? 'Đang khởi tạo...' : 'Khởi tạo Tracking'}
                    </Button>
                  </PermissionWrapper>
                )}
              </div>
            }
            size="small"
          >
            <div style={{ minHeight: '300px', padding: '12px' }}>
              {currentOrderWithTracking?.trackingSteps && currentOrderWithTracking.trackingSteps.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {[...currentOrderWithTracking.trackingSteps]
                    .sort((a, b) => a.stepNumber - b.stepNumber)
                    .map((step, index) => (
                    <div
                      key={step.id}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '16px',
                        backgroundColor: '#fafafa',
                        borderRadius: '8px',
                        padding: '16px',
                        border: '1px solid #f0f0f0'
                      }}
                    >
                      {/* Step Icon */}
                      <div
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontWeight: 'bold',
                          fontSize: '16px',
                          backgroundColor:
                            step.status === 'completed' ? '#52c41a' :
                            step.status === 'delayed' ? '#faad14' :
                            step.status === 'failed' ? '#f5222d' :
                            '#8c8c8c',
                          minWidth: '40px'
                        }}
                      >
                        {step.stepNumber}
                      </div>

                      {/* Step Info */}
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: '8px',
                          }}
                        >
                          <Title level={5} style={{ margin: 0, fontSize: '16px' }}>
                            {stepLabels[step.stepName as keyof typeof stepLabels]}
                          </Title>
                          <Space size="small">
                            <Badge
                              variant={
                                step.status === 'completed' ? 'success' :
                                step.status === 'delayed' ? 'warning' :
                                step.status === 'failed' ? 'error' : 'default'
                              }
                            >
                              {statusLabels[step.status as keyof typeof statusLabels]}
                            </Badge>
                            <PermissionWrapper resource="tracking" action="update">
                              <Button
                                size="small"
                                type="primary"
                                onClick={() => handleUpdateStep(step)}
                              >
                                Cập nhật
                              </Button>
                            </PermissionWrapper>
                          </Space>
                        </div>
                        
                        {step.detail && (
                          <div style={{ fontSize: '13px', color: '#666', lineHeight: '1.5' }}>
                            {step.detail.location && (
                              <div style={{ marginBottom: '2px' }}>
                                <strong>Vị trí:</strong> {step.detail.location}
                              </div>
                            )}
                            {step.detail.description && (
                              <div style={{ marginBottom: '2px' }}>
                                <strong>Mô tả:</strong> {step.detail.description}
                              </div>
                            )}
                            {step.completedAt && (
                              <div>
                                <strong>Hoàn thành:</strong> {formatDate(step.completedAt)}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <div style={{ fontSize: '36px', marginBottom: '12px' }}>📦</div>
                  <Title level={4} style={{ color: '#8c8c8c', marginBottom: '8px' }}>
                    Chưa có tracking cho đơn hàng này
                  </Title>
                  <Text style={{ color: '#bfbfbf' }}>
                    Click "Khởi tạo Tracking" để bắt đầu theo dõi đơn hàng
                  </Text>
                </div>
              )}
            </div>
          </Card>
      )}

      {/* Update Step Modal */}
      {showUpdateModal && selectedStep && (
        <UpdateTrackingStepModal
          step={selectedStep}
          onClose={handleCloseUpdateModal}
          onUpdate={handleUpdateSuccess}
          updateTrackingStep={updateTrackingStep}
          isUpdating={isUpdating}
        />
      )}
      </div>
    </Modal>
  );
};

// Update Modal Component (same as before)
const UpdateTrackingStepModal: React.FC<{
  step: TrackingStep;
  onClose: () => void;
  onUpdate: () => void;
  updateTrackingStep: any;
  isUpdating: boolean;
}> = ({ step, onClose, onUpdate, updateTrackingStep, isUpdating }) => {
  const [status, setStatus] = useState(step.status);
  const [location, setLocation] = useState(step.detail?.location || '');
  const [description, setDescription] = useState(step.detail?.description || '');
  const [shipperName, setShipperName] = useState(step.detail?.shipperName || '');
  const [shipperPhone, setShipperPhone] = useState(step.detail?.shipperPhone || '');
  const [hasIssue, setHasIssue] = useState(step.detail?.hasIssue || false);
  const [issueReason, setIssueReason] = useState(step.detail?.issueReason || '');

  const stepLabels = {
    preparing: 'Chuẩn bị vận chuyển',
    picked_up: 'Lấy hàng thành công',
    in_transit: 'Đang trên đường giao',
    out_for_delivery: 'Chuẩn bị giao hàng',
    delivered: 'Đã giao thành công'
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await updateTrackingStep({
        stepId: step.id,
        data: {
          status,
          completedAt: status === 'completed' ? new Date().toISOString() : undefined,
          location,
          description,
          shipperName: step.stepName === 'out_for_delivery' ? shipperName : undefined,
          shipperPhone: step.stepName === 'out_for_delivery' ? shipperPhone : undefined,
          hasIssue,
          issueReason: hasIssue ? issueReason : undefined,
          issueType: hasIssue ? 'other' : undefined,
        },
      }).unwrap();
      
      toast.success('Cập nhật tracking thành công!');
      onUpdate();
    } catch (error) {
      console.error('Failed to update tracking:', error);
      toast.error('Không thể cập nhật tracking. Vui lòng thử lại.');
    }
  };

  return (
    <Modal
      title={`Cập Nhật: ${stepLabels[step.stepName as keyof typeof stepLabels]}`}
      open={true}
      onCancel={onClose}
      width={600}
      footer={null}
      centered
    >
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'medium' }}>
            Trạng thái
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #d9d9d9',
              borderRadius: '6px',
            }}
          >
            <option value="pending">Chờ xử lý</option>
            <option value="completed">Hoàn thành</option>
            <option value="delayed">Chậm trễ</option>
            <option value="failed">Thất bại</option>
            <option value="on_hold">Tạm hoãn</option>
          </select>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'medium' }}>
            Vị trí hiện tại
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="VD: Bưu cục Cái Răng, Cần Thơ"
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #d9d9d9',
              borderRadius: '6px',
            }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'medium' }}>
            Mô tả chi tiết
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Mô tả trạng thái hiện tại của kiện hàng..."
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #d9d9d9',
              borderRadius: '6px',
              resize: 'vertical',
            }}
          />
        </div>

        {/* Shipper Info for step 4 */}
        {step.stepName === 'out_for_delivery' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'medium' }}>
                Tên shipper
              </label>
              <input
                type="text"
                value={shipperName}
                onChange={(e) => setShipperName(e.target.value)}
                placeholder="Tên người giao hàng"
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '6px',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'medium' }}>
                SĐT shipper
              </label>
              <input
                type="tel"
                value={shipperPhone}
                onChange={(e) => setShipperPhone(e.target.value)}
                placeholder="Số điện thoại"
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '6px',
                }}
              />
            </div>
          </div>
        )}

        {/* Issue Handling */}
        <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: '16px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <input
              type="checkbox"
              id="hasIssue"
              checked={hasIssue}
              onChange={(e) => setHasIssue(e.target.checked)}
            />
            <label htmlFor="hasIssue" style={{ fontWeight: 'medium' }}>
              Có vấn đề với đơn hàng này
            </label>
          </div>

          {hasIssue && (
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'medium' }}>
                Mô tả vấn đề
              </label>
              <textarea
                value={issueReason}
                onChange={(e) => setIssueReason(e.target.value)}
                rows={3}
                placeholder="Mô tả chi tiết vấn đề gặp phải..."
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '6px',
                  resize: 'vertical',
                }}
              />
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #f0f0f0', paddingTop: '16px' }}>
          <Button onClick={onClose} disabled={isUpdating}>
            Hủy
          </Button>
          <Button type="primary" htmlType="submit" loading={isUpdating}>
            {isUpdating ? 'Đang cập nhật...' : 'Cập Nhật'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default OrderTrackingInlineView;