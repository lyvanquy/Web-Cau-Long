import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '@/components/common/Button';
import { formatPrice } from '@/utils/format';

interface PriceRange {
  min: number;
  max: number;
}

interface FilterOption {
  id: string;
  name: string;
}

interface FilterGroup {
  id: string;
  name: string;
  options: FilterOption[];
}

interface FilterPanelProps {
  priceRange: PriceRange;
  onPriceRangeChange: (range: PriceRange) => void;
  filterGroups: FilterGroup[];
  selectedFilters: Record<string, string[]>;
  onFilterChange: (
    groupId: string,
    optionId: string,
    isSelected: boolean
  ) => void;
  onClearFilters: () => void;
  isMobile?: boolean;
  onCloseMobile?: () => void;
}

const FilterPanel: React.FC<FilterPanelProps> = ({
  priceRange,
  onPriceRangeChange,
  filterGroups,
  selectedFilters,
  onFilterChange,
  onClearFilters,
  isMobile = false,
  onCloseMobile,
}) => {
  const { t } = useTranslation();
  const [localPriceRange, setLocalPriceRange] =
    useState<PriceRange>(priceRange);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    filterGroups.reduce((acc, group) => ({ ...acc, [group.id]: true }), {})
  );

  const handlePriceInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: 'min' | 'max'
  ) => {
    const value = parseInt(e.target.value) || 0;
    setLocalPriceRange((prev) => ({ ...prev, [type]: value }));
  };

  const handlePriceRangeApply = () => {
    onPriceRangeChange(localPriceRange);
  };

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const baseClasses = `bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-5 ${
    isMobile
      ? 'fixed inset-0 z-50 overflow-auto'
      : 'sticky top-24 max-h-[calc(100vh-120px)] overflow-auto'
  }`;

  return (
    <div className={baseClasses}>
      {isMobile && (
        <div className="flex justify-between items-center mb-4 border-b border-neutral-200 dark:border-neutral-700 pb-3">
          <h2 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100">
            {t('shop.filters.title')}
          </h2>
          <button
            onClick={onCloseMobile}
            className="text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
            aria-label={t('shop.filters.close')}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      )}

      <div className="space-y-6">
        {/* Enhanced Price Range Filter */}
        <div className="relative overflow-hidden">
          {/* Header with icon */}
          <div className="flex items-center space-x-2 mb-4">
            <div className="p-2 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-lg">
              <svg className="w-4 h-4 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100">
              {t('shop.filters.priceRange')}
            </h3>
          </div>

          {/* Quick Price Presets - Enhanced Grid */}
          <div className="mb-6">
            <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400 mb-3 flex items-center">
              <svg className="w-4 h-4 mr-2 text-primary-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
              </svg>
              Khoảng giá phổ biến
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { 
                  label: 'Dưới 200K', 
                  min: 0, 
                  max: 200000, 
                  hoverGradient: 'from-emerald-400 to-teal-500',
                  selectedGradient: 'from-emerald-500 to-teal-600',
                  defaultClasses: 'border-emerald-200 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 hover:border-emerald-300 dark:hover:border-emerald-600'
                },
                { 
                  label: '200K - 500K', 
                  min: 200000, 
                  max: 500000,
                  hoverGradient: 'from-blue-400 to-indigo-500',
                  selectedGradient: 'from-blue-500 to-indigo-600', 
                  defaultClasses: 'border-blue-200 dark:border-blue-700 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 hover:border-blue-300 dark:hover:border-blue-600'
                },
                { 
                  label: '500K - 1M', 
                  min: 500000, 
                  max: 1000000,
                  hoverGradient: 'from-amber-400 to-orange-500',
                  selectedGradient: 'from-amber-500 to-orange-600',
                  defaultClasses: 'border-amber-200 dark:border-amber-700 bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 hover:border-amber-300 dark:hover:border-amber-600'
                },
                { 
                  label: '1M - 3M', 
                  min: 1000000, 
                  max: 3000000,
                  hoverGradient: 'from-violet-400 to-purple-500',
                  selectedGradient: 'from-violet-500 to-purple-600',
                  defaultClasses: 'border-violet-200 dark:border-violet-700 bg-violet-50 dark:bg-violet-950 text-violet-700 dark:text-violet-300 hover:border-violet-300 dark:hover:border-violet-600'
                },
                { 
                  label: '3M - 8M', 
                  min: 3000000, 
                  max: 8000000,
                  hoverGradient: 'from-rose-400 to-pink-500',
                  selectedGradient: 'from-rose-500 to-pink-600',
                  defaultClasses: 'border-rose-200 dark:border-rose-700 bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 hover:border-rose-300 dark:hover:border-rose-600'
                },
                { 
                  label: 'Trên 8M', 
                  min: 8000000, 
                  max: 100000000,
                  hoverGradient: 'from-red-500 to-red-600',
                  selectedGradient: 'from-red-600 to-red-700',
                  defaultClasses: 'border-red-200 dark:border-red-700 bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 hover:border-red-300 dark:hover:border-red-600'
                },
              ].map((preset) => {
                const isSelected = localPriceRange.min === preset.min && localPriceRange.max === preset.max;
                return (
                  <button
                    key={preset.label}
                    onClick={() => {
                      setLocalPriceRange({ min: preset.min, max: preset.max });
                    }}
                    className={`group relative p-3 rounded-xl border-2 transition-all duration-300 overflow-hidden hover:shadow-md hover:scale-102 ${
                      isSelected
                        ? `bg-gradient-to-r ${preset.selectedGradient} text-white shadow-lg transform scale-105 border-transparent`
                        : preset.defaultClasses
                    }`}
                  >
                    {/* Background gradient on hover */}
                    <div className={`absolute inset-0 bg-gradient-to-r ${preset.hoverGradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                    
                    {/* Content */}
                    <div className="relative text-center">
                      <p className="text-sm font-semibold leading-none mb-1">{preset.label}</p>
                      <p className={`text-xs opacity-80 ${isSelected ? 'text-white' : 'text-neutral-500 dark:text-neutral-400'}`}>
                        {preset.max === 100000000 ? `Từ ${formatPrice(preset.min)}` : `${formatPrice(preset.min)} - ${formatPrice(preset.max)}`}
                      </p>
                    </div>
                    
                    {/* Selection indicator */}
                    {isSelected && (
                      <div className="absolute top-2 right-2">
                        <div className="w-3 h-3 bg-white rounded-full flex items-center justify-center">
                          <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Range Inputs - Enhanced */}
          <div className="mb-4">
            <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400 mb-3 flex items-center">
              <svg className="w-4 h-4 mr-2 text-secondary-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
              Tùy chỉnh khoảng giá
            </p>
            
            <div className="space-y-4">
              {/* Min Price Input */}
              <div className="relative">
                <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2 block">
                  {t('shop.filters.minPrice')}
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500 dark:text-neutral-400">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <input
                    type="number"
                    value={localPriceRange.min}
                    onChange={(e) => handlePriceInputChange(e, 'min')}
                    className="w-full pl-10 pr-4 py-3 border-2 border-neutral-200 dark:border-neutral-600 rounded-xl bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 focus:border-primary-500 dark:focus:border-primary-400 focus:ring-2 focus:ring-primary-500/20 transition-all duration-200 text-sm font-medium"
                    min={0}
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Separator */}
              <div className="flex items-center justify-center">
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-neutral-300 dark:via-neutral-600 to-transparent"></div>
                <div className="px-3 text-neutral-500 dark:text-neutral-400 text-sm font-medium">đến</div>
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-neutral-300 dark:via-neutral-600 to-transparent"></div>
              </div>

              {/* Max Price Input */}
              <div className="relative">
                <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2 block">
                  {t('shop.filters.maxPrice')}
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500 dark:text-neutral-400">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <input
                    type="number"
                    value={localPriceRange.max}
                    onChange={(e) => handlePriceInputChange(e, 'max')}
                    className="w-full pl-10 pr-4 py-3 border-2 border-neutral-200 dark:border-neutral-600 rounded-xl bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 focus:border-primary-500 dark:focus:border-primary-400 focus:ring-2 focus:ring-primary-500/20 transition-all duration-200 text-sm font-medium"
                    min={0}
                    placeholder="10000000"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Price Display & Apply Button */}
          <div className="bg-gradient-to-r from-neutral-50 to-neutral-100 dark:from-neutral-800/50 dark:to-neutral-700/50 rounded-xl p-4 border border-neutral-200 dark:border-neutral-600">
            <div className="flex justify-between items-center text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-3">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>{formatPrice(localPriceRange.min)}</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-0.5 bg-gradient-to-r from-green-500 to-blue-500 rounded-full"></div>
              </div>
              <div className="flex items-center space-x-2">
                <span>{formatPrice(localPriceRange.max)}</span>
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              </div>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={handlePriceRangeApply}
              fullWidth
              className="bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {t('shop.filters.apply')}
            </Button>
          </div>
        </div>

        {/* Enhanced Filter Groups */}
        {filterGroups.map((group, groupIndex) => (
          <div
            key={group.id}
            className="relative overflow-hidden"
          >
            {/* Enhanced Header */}
            <div className="flex items-center space-x-2 mb-4">
              <div className="p-2 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-lg">
                <svg className="w-4 h-4 text-indigo-600 dark:text-indigo-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <button
                className="flex-1 flex justify-between items-center w-full text-left group"
                onClick={() => toggleGroup(group.id)}
                aria-expanded={expandedGroups[group.id]}
              >
                <h3 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-200">
                  {group.name}
                </h3>
                <div className={`p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-700 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/30 transition-all duration-200 ${
                  expandedGroups[group.id] ? 'bg-primary-100 dark:bg-primary-900/30' : ''
                }`}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-4 w-4 text-neutral-600 dark:text-neutral-400 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-all duration-300 ${
                      expandedGroups[group.id] ? 'transform rotate-180' : ''
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </button>
            </div>

            {/* Enhanced Options List */}
            {expandedGroups[group.id] && (
              <div className="space-y-2 pb-6">
                <div className="bg-gradient-to-r from-neutral-50 to-neutral-100 dark:from-neutral-800/50 dark:to-neutral-700/50 rounded-xl p-4 border border-neutral-200 dark:border-neutral-600">
                  {group.options.map((option, optionIndex) => {
                    const isSelected = selectedFilters[group.id]?.includes(option.id) || false;
                    
                    // Extract category count from name (if exists)
                    const nameMatch = option.name.match(/^(.+?)\s*\((\d+)\)\s*$/);
                    const categoryName = nameMatch ? nameMatch[1] : option.name;
                    const categoryCount = nameMatch ? nameMatch[2] : '';

                    return (
                      <div 
                        key={option.id} 
                        className={`group flex items-center justify-between p-3 rounded-lg transition-all duration-200 hover:bg-white dark:hover:bg-neutral-700 ${
                          isSelected ? 'bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-700' : 'border border-transparent'
                        }`}
                      >
                        <div className="flex items-center flex-1">
                          {/* Custom Checkbox */}
                          <div className="relative">
                            <input
                              type="checkbox"
                              id={`${group.id}-${option.id}`}
                              checked={isSelected}
                              onChange={(e) =>
                                onFilterChange(group.id, option.id, e.target.checked)
                              }
                              className="sr-only"
                            />
                            <label
                              htmlFor={`${group.id}-${option.id}`}
                              className={`flex items-center justify-center w-5 h-5 rounded-md border-2 cursor-pointer transition-all duration-200 ${
                                isSelected
                                  ? 'bg-gradient-to-r from-primary-500 to-secondary-500 border-primary-500 shadow-md'
                                  : 'border-neutral-300 dark:border-neutral-600 hover:border-primary-400 dark:hover:border-primary-500 bg-white dark:bg-neutral-800'
                              }`}
                            >
                              {isSelected && (
                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </label>
                          </div>

                          {/* Category Name */}
                          <div className="ml-3 flex-1">
                            <label
                              htmlFor={`${group.id}-${option.id}`}
                              className={`text-sm font-medium cursor-pointer transition-colors duration-200 ${
                                isSelected 
                                  ? 'text-primary-700 dark:text-primary-300' 
                                  : 'text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100'
                              }`}
                            >
                              {categoryName}
                            </label>
                          </div>
                        </div>

                        {/* Category Count Badge */}
                        {categoryCount && (
                          <div className={`ml-3 px-2.5 py-1 rounded-full text-xs font-semibold transition-all duration-200 ${
                            isSelected
                              ? 'bg-primary-500 text-white shadow-sm'
                              : 'bg-neutral-200 dark:bg-neutral-600 text-neutral-600 dark:text-neutral-300 group-hover:bg-neutral-300 dark:group-hover:bg-neutral-500'
                          }`}>
                            {categoryCount}
                          </div>
                        )}

                        {/* Selection Indicator */}
                        {isSelected && (
                          <div className="ml-2 w-2 h-2 bg-primary-500 rounded-full animate-pulse"></div>
                        )}
                      </div>
                    );
                  })}

                  {/* Show count summary */}
                  <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-600">
                    <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                      <span className="flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                        </svg>
                        Tổng: {group.options.length} danh mục
                      </span>
                      <span className="flex items-center">
                        {selectedFilters[group.id]?.length > 0 && (
                          <>
                            <div className="w-2 h-2 bg-primary-500 rounded-full mr-1"></div>
                            Đã chọn: {selectedFilters[group.id]?.length}
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Clear Filters Button */}
        <div className="pt-3 border-t border-neutral-200 dark:border-neutral-700">
          <Button variant="ghost" size="sm" onClick={onClearFilters} fullWidth>
            {t('shop.filters.clear')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;
