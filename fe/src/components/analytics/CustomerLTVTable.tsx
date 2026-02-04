import React from 'react';
import { Table, Tag, Avatar } from 'antd';
import { CustomerLTVData } from '@/services/analyticsApi';
import LoadingSkeleton from './LoadingSkeleton';
import EmptyState from './EmptyState';
import useResponsive from '@/hooks/useResponsive';

interface CustomerLTVTableProps {
  data: CustomerLTVData[];
  isLoading?: boolean;
  title?: string;
}

const CustomerLTVTable: React.FC<CustomerLTVTableProps> = ({
  data,
  isLoading = false,
  title = "👑 Top Khách Hàng theo LTV"
}) => {
  const { isMobile } = useResponsive();

  if (isLoading) {
    return <LoadingSkeleton type="table" />;
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        type="no-data"
        title="Chưa có dữ liệu khách hàng"
        description="Hệ thống chưa có đủ dữ liệu để phân tích Customer LTV."
        illustration="chart"
        action={{
          label: 'Refresh dữ liệu',
          onClick: () => window.location.reload(),
          icon: '🔄'
        }}
      />
    );
  }

  // Get customer segment based on LTV
  const getCustomerSegment = (ltv: number) => {
    if (ltv >= 50000000) return { label: 'VIP', color: '#722ed1' };
    if (ltv >= 10000000) return { label: 'Premium', color: '#1890ff' };
    if (ltv >= 1000000) return { label: 'Regular', color: '#52c41a' };
    return { label: 'New', color: '#faad14' };
  };

  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(value);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const columns = [
    {
      title: '#',
      dataIndex: 'rank',
      key: 'rank',
      width: 50,
      render: (_: any, __: any, index: number) => (
        <div className="flex items-center justify-center">
          <div className={`
            w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white
            ${index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-600' : 'bg-blue-500'}
          `}>
            {index + 1}
          </div>
        </div>
      ),
    },
    {
      title: 'Khách hàng',
      dataIndex: 'customer',
      key: 'customer',
      width: isMobile ? 200 : 280,
      render: (_: any, record: CustomerLTVData) => (
        <div className="flex items-center space-x-3">
          <Avatar
            size={isMobile ? 32 : 40}
            style={{ 
              backgroundColor: '#1890ff',
              fontSize: isMobile ? '12px' : '14px'
            }}
          >
            {record.name.charAt(0).toUpperCase()}
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-neutral-800 dark:text-neutral-100 truncate">
              {record.name}
            </div>
            {!isMobile && (
              <div className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                {record.email}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      title: 'LTV',
      dataIndex: 'ltv',
      key: 'ltv',
      width: isMobile ? 100 : 120,
      sorter: (a: CustomerLTVData, b: CustomerLTVData) => a.ltv - b.ltv,
      render: (value: number) => (
        <div className="text-right">
          <div className="font-bold text-green-600 dark:text-green-400">
            {formatCurrency(value)}
          </div>
        </div>
      ),
    },
    {
      title: 'Phân khúc',
      dataIndex: 'segment',
      key: 'segment',
      width: isMobile ? 80 : 100,
      render: (_: any, record: CustomerLTVData) => {
        const segment = getCustomerSegment(record.ltv);
        return (
          <Tag color={segment.color} className="font-medium">
            {segment.label}
          </Tag>
        );
      },
    },
    ...(isMobile ? [] : [
      {
        title: 'Đơn hàng',
        dataIndex: 'totalOrders',
        key: 'totalOrders',
        width: 100,
        sorter: (a: CustomerLTVData, b: CustomerLTVData) => a.totalOrders - b.totalOrders,
        render: (value: number) => (
          <div className="text-center">
            <div className="font-semibold text-blue-600 dark:text-blue-400">
              {value}
            </div>
          </div>
        ),
      },
      {
        title: 'AOV',
        dataIndex: 'averageOrderValue',
        key: 'averageOrderValue',
        width: 120,
        render: (value: number) => (
          <div className="text-right">
            <div className="font-medium text-purple-600 dark:text-purple-400">
              {formatCurrency(value)}
            </div>
          </div>
        ),
      },
      {
        title: 'Ngày tham gia',
        dataIndex: 'joinDate',
        key: 'joinDate',
        width: 120,
        render: (value: string) => (
          <div className="text-center text-sm text-neutral-600 dark:text-neutral-400">
            {formatDate(value)}
          </div>
        ),
      }
    ])
  ];

  return (
    <div 
      className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg hover:shadow-2xl p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700 transition-all duration-300"
      data-chart-container
      data-chart-title="customer-ltv-table"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-2 sm:space-y-0">
        <h3 className="text-lg sm:text-xl font-bold text-neutral-800 dark:text-neutral-100">
          {title}
        </h3>
        <div className="flex items-center space-x-4">
          <div className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
            Top {data.length} khách hàng
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table
          dataSource={data}
          columns={columns}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: false,
            showQuickJumper: false,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} của ${total} khách hàng`,
          }}
          size={isMobile ? 'small' : 'middle'}
          className="customer-ltv-table"
          scroll={{ x: isMobile ? 400 : undefined }}
        />
      </div>

      {/* Quick Stats */}
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="text-center p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-yellow-600 dark:text-yellow-400 font-medium">
            Avg LTV
          </div>
          <div className="text-base sm:text-lg font-bold text-yellow-700 dark:text-yellow-300">
            {formatCurrency(data.reduce((sum, customer) => sum + customer.ltv, 0) / data.length)}
          </div>
        </div>
        <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-blue-600 dark:text-blue-400 font-medium">
            Top LTV
          </div>
          <div className="text-base sm:text-lg font-bold text-blue-700 dark:text-blue-300">
            {data.length > 0 ? formatCurrency(Math.max(...data.map(c => c.ltv))) : '0'}
          </div>
        </div>
        <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-green-600 dark:text-green-400 font-medium">
            Avg Orders
          </div>
          <div className="text-base sm:text-lg font-bold text-green-700 dark:text-green-300">
            {Math.round(data.reduce((sum, customer) => sum + customer.totalOrders, 0) / data.length)}
          </div>
        </div>
        <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-purple-600 dark:text-purple-400 font-medium">
            Avg AOV
          </div>
          <div className="text-base sm:text-lg font-bold text-purple-700 dark:text-purple-300">
            {formatCurrency(data.reduce((sum, customer) => sum + customer.averageOrderValue, 0) / data.length)}
          </div>
        </div>
      </div>

      <style>{`
        .customer-ltv-table .ant-table-thead > tr > th {
          background-color: transparent;
          border-bottom: 2px solid #f0f0f0;
          font-weight: 600;
        }
        
        .dark .customer-ltv-table .ant-table-thead > tr > th {
          border-bottom-color: #404040;
          color: #e5e5e5;
        }
        
        .customer-ltv-table .ant-table-tbody > tr:hover > td {
          background-color: #f8fafc;
        }
        
        .dark .customer-ltv-table .ant-table-tbody > tr:hover > td {
          background-color: #374151;
        }
      `}</style>
    </div>
  );
};

export default CustomerLTVTable;