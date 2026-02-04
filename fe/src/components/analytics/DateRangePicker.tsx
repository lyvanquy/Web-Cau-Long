import React, { useState } from 'react';
import { DatePicker } from 'antd';
import dayjs, { Dayjs } from 'dayjs';

const { RangePicker } = DatePicker;

interface DateRangePickerProps {
  onDateRangeChange: (startDate: string | null, endDate: string | null) => void;
  loading?: boolean;
  defaultRange?: [string, string];
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({
  onDateRangeChange,
  loading = false,
  defaultRange
}) => {
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(
    defaultRange ? [dayjs(defaultRange[0]), dayjs(defaultRange[1])] : null
  );

  // Quick select presets
  const presets = [
    {
      label: '7 ngày qua',
      value: [dayjs().subtract(7, 'day'), dayjs()] as [Dayjs, Dayjs]
    },
    {
      label: '30 ngày qua',
      value: [dayjs().subtract(30, 'day'), dayjs()] as [Dayjs, Dayjs]
    },
    {
      label: '90 ngày qua', 
      value: [dayjs().subtract(90, 'day'), dayjs()] as [Dayjs, Dayjs]
    },
    {
      label: 'Tháng này',
      value: [dayjs().startOf('month'), dayjs()] as [Dayjs, Dayjs]
    },
    {
      label: 'Tháng trước',
      value: [dayjs().subtract(1, 'month').startOf('month'), dayjs().subtract(1, 'month').endOf('month')] as [Dayjs, Dayjs]
    },
    {
      label: 'Năm nay',
      value: [dayjs().startOf('year'), dayjs()] as [Dayjs, Dayjs]
    }
  ];

  const handleDateChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    setDateRange(dates);
    
    if (dates && dates[0] && dates[1]) {
      // Convert to YYYY-MM-DD format for API
      const startDate = dates[0].format('YYYY-MM-DD');
      const endDate = dates[1].format('YYYY-MM-DD');
      onDateRangeChange(startDate, endDate);
    } else {
      // Reset to default (last 30 days)
      onDateRangeChange(null, null);
    }
  };

  const handleClear = () => {
    setDateRange(null);
    onDateRangeChange(null, null);
  };

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-white dark:bg-neutral-800 rounded-xl border border-neutral-200 dark:border-neutral-700">
      <div className="flex items-center space-x-3">
        <div className="text-2xl">📅</div>
        <div>
          <h3 className="font-semibold text-neutral-800 dark:text-neutral-100">
            Khoảng thời gian
          </h3>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Chọn khoảng thời gian để phân tích
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 ml-auto">
        <RangePicker
          value={dateRange}
          onChange={handleDateChange}
          format="DD/MM/YYYY"
          placeholder={['Từ ngày', 'Đến ngày']}
          allowClear
          disabled={loading}
          disabledDate={(current) => {
            // Disable dates in the future
            return current && current > dayjs().endOf('day');
          }}
          presets={presets}
          className="dark:bg-neutral-700 dark:border-neutral-600"
          size="large"
        />
        
        {dateRange && (
          <button
            onClick={handleClear}
            disabled={loading}
            className="px-3 py-2 text-sm bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 text-neutral-700 dark:text-neutral-300 rounded-lg transition-colors duration-200 disabled:opacity-50"
          >
            🔄 Mặc định
          </button>
        )}
      </div>

      {dateRange && (
        <div className="w-full sm:w-auto text-sm text-neutral-600 dark:text-neutral-400 bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded-lg">
          <div className="flex items-center space-x-2">
            <span className="font-medium">📊 Phân tích:</span>
            <span>
              {dateRange[0]?.format('DD/MM/YYYY')} - {dateRange[1]?.format('DD/MM/YYYY')}
            </span>
            <span className="text-blue-600 dark:text-blue-400 font-medium">
              ({dateRange[1]?.diff(dateRange[0], 'day') + 1} ngày)
            </span>
          </div>
        </div>
      )}

      {loading && (
        <div className="flex items-center space-x-2 text-sm text-blue-600 dark:text-blue-400">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          <span>Đang tải dữ liệu...</span>
        </div>
      )}
    </div>
  );
};

export default DateRangePicker;