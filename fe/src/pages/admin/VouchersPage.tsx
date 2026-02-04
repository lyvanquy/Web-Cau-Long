import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Table, 
  Button, 
  Space, 
  Tag, 
  Modal, 
  Typography, 
  Card, 
  Row, 
  Col, 
  Statistic,
  Input,
  Select,
  Popconfirm,
  message,
  DatePicker,
  Form,
  InputNumber,
  Switch,
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  SearchOutlined,
  ReloadOutlined,
  PercentageOutlined,
  DollarOutlined,
  TruckOutlined,
} from '@ant-design/icons';
import { formatPrice } from '@/utils/format';
import {
  useGetAllVouchersQuery,
  useCreateVoucherMutation,
  useUpdateVoucherMutation,
  useDeleteVoucherMutation,
  useGetVoucherStatsQuery,
  type Voucher,
  type CreateVoucherRequest,
} from '@/services/voucherApi';
import dayjs from 'dayjs';

const { Title } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

const AdminVouchersPage: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  
  // States
  const [searchParams, setSearchParams] = useState({
    page: 1,
    limit: 10,
    search: '',
    isActive: undefined,
    type: '',
    sortBy: 'createdAt',
    sortOrder: 'DESC' as 'ASC' | 'DESC',
  });
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<Voucher | null>(null);

  // API hooks
  const { data: vouchersData, isLoading, refetch } = useGetAllVouchersQuery(searchParams);
  const { data: statsData } = useGetVoucherStatsQuery();
  const [createVoucher, { isLoading: isCreating }] = useCreateVoucherMutation();
  const [updateVoucher, { isLoading: isUpdating }] = useUpdateVoucherMutation();
  const [deleteVoucher] = useDeleteVoucherMutation();

  const vouchers = vouchersData?.data?.vouchers || [];
  const pagination = vouchersData?.data?.pagination;
  const stats = statsData?.data;

  // Handlers
  const handleSearch = (value: string) => {
    setSearchParams(prev => ({ ...prev, search: value, page: 1 }));
  };

  const handleFilterChange = (key: string, value: any) => {
    setSearchParams(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleTableChange = (paginationConfig: any, filters: any, sorter: any) => {
    setSearchParams(prev => ({
      ...prev,
      page: paginationConfig.current,
      limit: paginationConfig.pageSize,
      sortBy: sorter.field || 'createdAt',
      sortOrder: sorter.order === 'ascend' ? 'ASC' : 'DESC',
    }));
  };

  const handleCreateVoucher = async (values: any) => {
    try {
      const voucherData: CreateVoucherRequest = {
        ...values,
        startDate: values.dateRange[0].toISOString(),
        endDate: values.dateRange[1].toISOString(),
      };
      
      await createVoucher(voucherData).unwrap();
      message.success('Tạo voucher thành công!');
      setIsCreateModalOpen(false);
      form.resetFields();
      refetch();
    } catch (error: any) {
      message.error(error.data?.message || 'Có lỗi xảy ra khi tạo voucher');
    }
  };

  const handleEditVoucher = async (values: any) => {
    if (!editingVoucher) return;
    
    try {
      const voucherData = {
        ...values,
        startDate: values.dateRange[0].toISOString(),
        endDate: values.dateRange[1].toISOString(),
      };
      
      await updateVoucher({ 
        id: editingVoucher.id, 
        data: voucherData 
      }).unwrap();
      
      message.success('Cập nhật voucher thành công!');
      setEditingVoucher(null);
      form.resetFields();
      refetch();
    } catch (error: any) {
      message.error(error.data?.message || 'Có lỗi xảy ra khi cập nhật voucher');
    }
  };

  const handleDeleteVoucher = async (id: string) => {
    try {
      await deleteVoucher(id).unwrap();
      message.success('Xóa voucher thành công!');
      refetch();
    } catch (error: any) {
      message.error(error.data?.message || 'Có lỗi xảy ra khi xóa voucher');
    }
  };

  const getVoucherTypeIcon = (type: string) => {
    switch (type) {
      case 'percentage':
        return <PercentageOutlined style={{ color: '#1890ff' }} />;
      case 'fixed_amount':
        return <DollarOutlined style={{ color: '#52c41a' }} />;
      case 'free_shipping':
        return <TruckOutlined style={{ color: '#fa8c16' }} />;
      default:
        return null;
    }
  };

  const getVoucherTypeColor = (type: string) => {
    switch (type) {
      case 'percentage':
        return 'blue';
      case 'fixed_amount':
        return 'green';
      case 'free_shipping':
        return 'orange';
      default:
        return 'default';
    }
  };

  const formatVoucherValue = (voucher: Voucher) => {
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

  const columns = [
    {
      title: 'Mã voucher',
      dataIndex: 'code',
      key: 'code',
      render: (code: string) => (
        <span className="font-mono font-bold bg-gray-100 px-2 py-1 rounded">
          {code}
        </span>
      ),
    },
    {
      title: 'Tên voucher',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: 'Loại',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={getVoucherTypeColor(type)} icon={getVoucherTypeIcon(type)}>
          {type === 'percentage' ? 'Phần trăm' : 
           type === 'fixed_amount' ? 'Số tiền' : 
           'Miễn phí ship'}
        </Tag>
      ),
    },
    {
      title: 'Giá trị',
      dataIndex: 'value',
      key: 'value',
      render: (_: any, voucher: Voucher) => formatVoucherValue(voucher),
    },
    {
      title: 'Đơn tối thiểu',
      dataIndex: 'minOrderValue',
      key: 'minOrderValue',
      render: (value: number) => value ? formatPrice(value) : '---',
    },
    {
      title: 'Sử dụng',
      key: 'usage',
      render: (_: any, voucher: Voucher) => (
        <span>
          {voucher.usedCount}
          {voucher.usageLimit && ` / ${voucher.usageLimit}`}
        </span>
      ),
    },
    {
      title: 'Ngày hết hạn',
      dataIndex: 'endDate',
      key: 'endDate',
      render: (date: string) => dayjs(date).format('DD/MM/YYYY'),
      sorter: true,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean, voucher: Voucher) => {
        const now = dayjs();
        const endDate = dayjs(voucher.endDate);
        const isExpired = now.isAfter(endDate);
        
        if (isExpired) {
          return <Tag color="red">Hết hạn</Tag>;
        }
        
        return (
          <Tag color={isActive ? 'green' : 'default'}>
            {isActive ? 'Hoạt động' : 'Tạm dừng'}
          </Tag>
        );
      },
    },
    {
      title: 'Thao tác',
      key: 'actions',
      render: (_: any, voucher: Voucher) => (
        <Space size="small">
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => {
              setEditingVoucher(voucher);
              form.setFieldsValue({
                ...voucher,
                dateRange: [dayjs(voucher.startDate), dayjs(voucher.endDate)],
              });
            }}
          >
            Sửa
          </Button>
          <Popconfirm
            title="Xác nhận xóa voucher?"
            description="Hành động này không thể hoàn tác."
            onConfirm={() => handleDeleteVoucher(voucher.id)}
            okText="Xóa"
            cancelText="Hủy"
          >
            <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
            >
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const voucherFormFields = (
    <>
      <Form.Item
        label="Mã voucher"
        name="code"
        rules={[
          { required: true, message: 'Vui lòng nhập mã voucher!' },
          { min: 3, message: 'Mã voucher ít nhất 3 ký tự!' },
          { max: 20, message: 'Mã voucher tối đa 20 ký tự!' },
        ]}
      >
        <Input 
          placeholder="VD: DISCOUNT10"
          style={{ textTransform: 'uppercase' }}
          onChange={(e) => {
            e.target.value = e.target.value.toUpperCase();
          }}
        />
      </Form.Item>

      <Form.Item
        label="Tên voucher"
        name="name"
        rules={[{ required: true, message: 'Vui lòng nhập tên voucher!' }]}
      >
        <Input placeholder="VD: Giảm 10% cho đơn hàng" />
      </Form.Item>

      <Form.Item
        label="Mô tả"
        name="description"
      >
        <Input.TextArea rows={3} placeholder="Mô tả chi tiết về voucher..." />
      </Form.Item>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="Loại voucher"
            name="type"
            rules={[{ required: true, message: 'Vui lòng chọn loại voucher!' }]}
          >
            <Select placeholder="Chọn loại voucher">
              <Option value="percentage">
                <PercentageOutlined /> Giảm theo phần trăm
              </Option>
              <Option value="fixed_amount">
                <DollarOutlined /> Giảm số tiền cố định
              </Option>
              <Option value="free_shipping">
                <TruckOutlined /> Miễn phí vận chuyển
              </Option>
            </Select>
          </Form.Item>
        </Col>
        
        <Col span={12}>
          <Form.Item
            label="Giá trị"
            name="value"
            rules={[{ required: true, message: 'Vui lòng nhập giá trị!' }]}
          >
            <InputNumber
              min={0}
              style={{ width: '100%' }}
              placeholder="VD: 10 (cho 10%) hoặc 50000 (cho 50k)"
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="Đơn hàng tối thiểu"
            name="minOrderValue"
          >
            <InputNumber
              min={0}
              style={{ width: '100%' }}
              placeholder="VD: 500000"
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            />
          </Form.Item>
        </Col>
        
        <Col span={12}>
          <Form.Item
            label="Giảm tối đa"
            name="maxDiscount"
          >
            <InputNumber
              min={0}
              style={{ width: '100%' }}
              placeholder="VD: 100000"
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item
        label="Thời gian hiệu lực"
        name="dateRange"
        rules={[{ required: true, message: 'Vui lòng chọn thời gian hiệu lực!' }]}
      >
        <RangePicker
          style={{ width: '100%' }}
          showTime
          format="DD/MM/YYYY HH:mm"
        />
      </Form.Item>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="Giới hạn sử dụng"
            name="usageLimit"
          >
            <InputNumber
              min={1}
              style={{ width: '100%' }}
              placeholder="Để trống = không giới hạn"
            />
          </Form.Item>
        </Col>
        
        <Col span={12}>
          <Form.Item
            label="Đối tượng sử dụng"
            name="userLimit"
            initialValue="all"
          >
            <Select>
              <Option value="all">Tất cả khách hàng</Option>
              <Option value="first_time">Khách hàng mới</Option>
              <Option value="existing">Khách hàng cũ</Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>

      <Form.Item
        label="Kích hoạt ngay"
        name="isActive"
        valuePropName="checked"
        initialValue={true}
      >
        <Switch checkedChildren="Bật" unCheckedChildren="Tắt" />
      </Form.Item>
    </>
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <Title level={2} className="!mb-0">
          🎫 Quản lý Vouchers
        </Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setIsCreateModalOpen(true)}
          size="large"
        >
          Tạo voucher mới
        </Button>
      </div>

      {/* Statistics */}
      {stats && (
        <Row gutter={16}>
          <Col span={6}>
            <Card>
              <Statistic
                title="Tổng vouchers"
                value={stats.totalVouchers}
                prefix="🎫"
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Đang hoạt động"
                value={stats.activeVouchers}
                prefix="✅"
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Đã hết hạn"
                value={stats.expiredVouchers}
                prefix="⏰"
                valueStyle={{ color: '#cf1322' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Vouchers phổ biến"
                value={stats.mostUsedVouchers?.[0]?.usedCount || 0}
                prefix="🔥"
                suffix={stats.mostUsedVouchers?.[0]?.code || '---'}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* Filters */}
      <Card>
        <Row gutter={16} align="middle">
          <Col span={8}>
            <Input
              placeholder="Tìm kiếm theo mã hoặc tên voucher..."
              prefix={<SearchOutlined />}
              value={searchParams.search}
              onChange={(e) => handleSearch(e.target.value)}
              allowClear
            />
          </Col>
          
          <Col span={4}>
            <Select
              placeholder="Trạng thái"
              value={searchParams.isActive}
              onChange={(value) => handleFilterChange('isActive', value)}
              allowClear
              style={{ width: '100%' }}
            >
              <Option value={true}>Hoạt động</Option>
              <Option value={false}>Tạm dừng</Option>
            </Select>
          </Col>
          
          <Col span={4}>
            <Select
              placeholder="Loại voucher"
              value={searchParams.type}
              onChange={(value) => handleFilterChange('type', value)}
              allowClear
              style={{ width: '100%' }}
            >
              <Option value="percentage">Phần trăm</Option>
              <Option value="fixed_amount">Số tiền</Option>
              <Option value="free_shipping">Miễn phí ship</Option>
            </Select>
          </Col>
          
          <Col span={4}>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => refetch()}
              loading={isLoading}
            >
              Làm mới
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={vouchers}
          rowKey="id"
          loading={isLoading}
          pagination={{
            current: pagination?.page,
            pageSize: pagination?.limit,
            total: pagination?.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} của ${total} vouchers`,
          }}
          onChange={handleTableChange}
          scroll={{ x: 1000 }}
        />
      </Card>

      {/* Create Modal */}
      <Modal
        title="🎫 Tạo voucher mới"
        open={isCreateModalOpen}
        onCancel={() => {
          setIsCreateModalOpen(false);
          form.resetFields();
        }}
        footer={null}
        width={800}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateVoucher}
        >
          {voucherFormFields}
          
          <Form.Item className="mb-0 text-right">
            <Space>
              <Button onClick={() => setIsCreateModalOpen(false)}>
                Hủy
              </Button>
              <Button 
                type="primary" 
                htmlType="submit"
                loading={isCreating}
              >
                Tạo voucher
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        title="✏️ Chỉnh sửa voucher"
        open={!!editingVoucher}
        onCancel={() => {
          setEditingVoucher(null);
          form.resetFields();
        }}
        footer={null}
        width={800}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleEditVoucher}
        >
          {voucherFormFields}
          
          <Form.Item className="mb-0 text-right">
            <Space>
              <Button onClick={() => setEditingVoucher(null)}>
                Hủy
              </Button>
              <Button 
                type="primary" 
                htmlType="submit"
                loading={isUpdating}
              >
                Cập nhật voucher
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminVouchersPage;