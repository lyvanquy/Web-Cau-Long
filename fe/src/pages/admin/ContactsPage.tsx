import React, { useState } from 'react';
import { Button } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import { useGetAllContactsQuery, useUpdateContactStatusMutation } from '@/services/contactApi';
import { Contact } from '@/services/contactApi';
import { usePermissions } from '@/hooks/usePermissions';
import PermissionWrapper from '@/components/common/PermissionWrapper';

const ContactsPage: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [subjectFilter, setSubjectFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Permissions hook
  const { hasPermission } = usePermissions();

  const [updateContactStatus] = useUpdateContactStatusMutation();
  
  const { data, isLoading, error, refetch } = useGetAllContactsQuery({
    page: currentPage,
    limit: 10,
    status: statusFilter || undefined,
    subject: subjectFilter || undefined,
    search: searchQuery || undefined,
    sortBy: 'createdAt',
    sortOrder: 'DESC',
  });

  const getSubjectText = (subject: string) => {
    const subjects = {
      'general': 'Tổng quát',
      'support': 'Hỗ trợ',
      'feedback': 'Phản hồi',
      'partnership': 'Hợp tác'
    };
    return subjects[subject as keyof typeof subjects] || subject;
  };

  const getStatusText = (status: string) => {
    const statuses = {
      'pending': 'Chưa xử lý',
      'resolved': 'Đã xử lý'
    };
    return statuses[status as keyof typeof statuses] || 'Chưa xử lý';
  };

  const getStatusColor = (status: string) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'resolved': 'bg-green-100 text-green-800'
    };
    return colors[status as keyof typeof colors] || 'bg-yellow-100 text-yellow-800';
  };

  const getSubjectColor = (subject: string) => {
    const colors = {
      'general': 'bg-blue-100 text-blue-800',
      'support': 'bg-orange-100 text-orange-800',
      'feedback': 'bg-purple-100 text-purple-800',
      'partnership': 'bg-green-100 text-green-800'
    };
    return colors[subject as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('vi-VN');
  };

  const handleStatusChange = async (contactId: string, newStatus: string) => {
    try {
      await updateContactStatus({
        id: contactId,
        status: newStatus as 'pending' | 'resolved'
      }).unwrap();
      
      // Refresh data
      refetch();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Có lỗi xảy ra khi cập nhật trạng thái');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 p-4">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          <span className="ml-2 text-neutral-600 dark:text-neutral-400">Đang tải...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 p-4">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-red-700 dark:text-red-400">
            Có lỗi xảy ra khi tải dữ liệu liên hệ. Vui lòng thử lại.
          </p>
          <button
            onClick={() => refetch()}
            className="mt-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors shadow-sm"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  const contacts = data?.data?.contacts || [];
  const pagination = data?.data?.pagination;

  // Calculate stats from current contacts
  const stats = {
    total: pagination?.totalItems || 0,
    pending: contacts.filter((c: Contact) => c.status === 'pending').length,
    resolved: contacts.filter((c: Contact) => c.status === 'resolved').length,
    today: contacts.filter((c: Contact) => {
      const contactDate = new Date(c.createdAt).toDateString();
      const todayDate = new Date().toDateString();
      return contactDate === todayDate;
    }).length
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2">
            🛎️ Quản lý Liên hệ
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Xem và quản lý tất cả tin nhắn liên hệ từ khách hàng
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-neutral-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2M4 13h2m13-5v2a1 1 0 01-1 1h-1m-4 0H9m0 0v6m4-6v6m1-10V4a1 1 0 00-1-1h-2a1 1 0 00-1 1v1M9 7h6" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">Tổng tin nhắn</p>
                <p className="text-2xl font-bold text-neutral-900 dark:text-white">{stats.total}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-neutral-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                <svg className="w-6 h-6 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">Chưa xử lý</p>
                <p className="text-2xl font-bold text-neutral-900 dark:text-white">{stats.pending}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-neutral-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">Đã xử lý</p>
                <p className="text-2xl font-bold text-neutral-900 dark:text-white">{stats.resolved}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Tìm kiếm
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tên, email, tin nhắn..."
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Trạng thái
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="">Tất cả</option>
                <option value="pending">Chưa xử lý</option>
                <option value="resolved">Đã xử lý</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Chủ đề
              </label>
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="">Tất cả</option>
                <option value="general">Tổng quát</option>
                <option value="support">Hỗ trợ</option>
                <option value="feedback">Phản hồi</option>
                <option value="partnership">Hợp tác</option>
              </select>
            </div>

            <div className="flex items-end">
              <Button
                type="primary"
                icon={<ReloadOutlined />}
                onClick={() => refetch()}
                size="large"
                block
              >
                Làm mới
              </Button>
            </div>
          </div>
        </div>

        {/* Contacts List */}
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow">
          {contacts.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-neutral-500 dark:text-neutral-400">Không có tin nhắn liên hệ nào.</p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-200 dark:divide-neutral-700">
              {contacts.map((contact: Contact) => (
                <div key={contact.id} className="p-6 hover:bg-neutral-50 dark:hover:bg-neutral-700">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">
                          {contact.name}
                        </h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSubjectColor(contact.subject)}`}>
                          {getSubjectText(contact.subject)}
                        </span>
                        <PermissionWrapper 
                          resource="contacts" 
                          action="update"
                          fallback={
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(contact.status)}`}>
                              {getStatusText(contact.status)}
                            </span>
                          }
                        >
                          <select
                            value={contact.status}
                            onChange={(e) => handleStatusChange(contact.id, e.target.value)}
                            className={`px-2 py-1 text-xs font-medium rounded-full border-0 ${getStatusColor(contact.status)} cursor-pointer focus:ring-2 focus:ring-primary-500`}
                          >
                            <option value="pending">Chưa xử lý</option>
                            <option value="resolved">Đã xử lý</option>
                          </select>
                        </PermissionWrapper>
                      </div>
                      <p className="text-sm text-green-600 dark:text-green-400 mb-1">
                        📧 {contact.email}
                      </p>
                      <p className="text-sm text-neutral-500 dark:text-neutral-400">
                        🕒 {formatDate(contact.createdAt)}
                      </p>
                    </div>
                    {!contact.isRead && (
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    )}
                  </div>
                  
                  <div className="bg-gray-50 dark:bg-gray-600 rounded-lg p-4 border-l-4 border-primary-500">
                    <p className="text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap">
                      {contact.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="px-6 py-4 border-t border-neutral-200 dark:border-neutral-700">
              <div className="flex items-center justify-between">
                <div className="text-sm text-neutral-700 dark:text-neutral-300">
                  Hiển thị {((currentPage - 1) * 10) + 1} - {Math.min(currentPage * 10, pagination.totalItems)} 
                  {' '}trong tổng số {pagination.totalItems} tin nhắn
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={!pagination.hasPrevPage}
                    className="px-4 py-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                  >
                    Trước
                  </button>
                  <span className="px-3 py-2 text-sm text-neutral-700 dark:text-neutral-300">
                    Trang {currentPage} / {pagination.totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, pagination.totalPages))}
                    disabled={!pagination.hasNextPage}
                    className="px-4 py-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                  >
                    Sau
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContactsPage;