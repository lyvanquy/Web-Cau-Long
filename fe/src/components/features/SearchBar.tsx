import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useDebounce } from '@/hooks/useDebounce';
import { useDispatch } from 'react-redux';
import { toggleSearch } from '@/features/ui/uiSlice';
import { useSearchProductsQuery } from '@/services/productApi';

interface SearchBarProps {
  className?: string;
  placeholder?: string;
  onClose?: () => void;
  isExpanded?: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({
  className = '',
  placeholder,
  onClose,
  isExpanded = false,
}) => {
  const { t, i18n } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [isActive, setIsActive] = useState(isExpanded);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Load recent searches on initial render
  useEffect(() => {
    try {
      // For testing - uncomment to reset searches
      // localStorage.removeItem('recentSearches');
      // localStorage.setItem('recentSearches', JSON.stringify(['Test search 1', 'Test search 2']));

      const storedSearches = localStorage.getItem('recentSearches');
      if (storedSearches) {
        const parsedSearches = JSON.parse(storedSearches);
        console.log('Initial load of recent searches:', parsedSearches);
        setRecentSearches(parsedSearches);
      } else {
        // Initialize with empty array if not exists
        localStorage.setItem('recentSearches', JSON.stringify([]));
      }
    } catch (error) {
      console.error('Error loading recent searches:', error);
    }
  }, []);

  // Reload recent searches when search becomes active
  useEffect(() => {
    if (isActive) {
      try {
        const storedSearches = localStorage.getItem('recentSearches');
        if (storedSearches) {
          const parsedSearches = JSON.parse(storedSearches);
          console.log('Reloading recent searches when active:', parsedSearches);
          setRecentSearches(parsedSearches);
        }
      } catch (error) {
        console.error('Error reloading recent searches:', error);
      }
    }
  }, [isActive]);

  const searchPlaceholder =
    placeholder || t('header.actions.searchPlaceholder');

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Use RTK Query hook to fetch search results
  const {
    data: searchResults,
    isFetching,
    isError,
  } = useSearchProductsQuery(
    { q: debouncedSearchTerm, limit: 5 },
    {
      skip: debouncedSearchTerm.length <= 1 || !isActive,
      refetchOnMountOrArgChange: true,
    }
  );

  // Get suggestions from search results
  const suggestions = searchResults?.data?.products || [];

  // Handle click outside to close search
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setIsActive(false);
        if (onClose) onClose();
      }
    };

    if (isActive) {
      document.addEventListener('mousedown', handleClickOutside);
      return () =>
        document.removeEventListener('mousedown', handleClickOutside);
    }
    return undefined;
  }, [onClose, isActive]);

  // Focus input when expanded
  useEffect(() => {
    if (isActive && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isActive]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
      setIsActive(false);
      dispatch(toggleSearch());
    }
  };

  const handleSuggestionClick = (id: number) => {
    // Find the product name to save as search term
    const product = suggestions.find((p) => p.id === id);
    if (product && product.name) {
      // Save the product name as a search term
      saveSearchTerm(product.name);
    }

    navigate(`/products/${product?.slug || id}`);
    setIsActive(false);
    dispatch(toggleSearch());
  };

  const toggleSearchBar = () => {
    setIsActive(!isActive);
    dispatch(toggleSearch());
  };

  // Clear all recent searches
  const clearRecentSearches = () => {
    try {
      localStorage.setItem('recentSearches', JSON.stringify([]));
      setRecentSearches([]);
      console.log('Cleared all recent searches');
    } catch (error) {
      console.error('Error clearing recent searches:', error);
    }
  };

  // Remove a single search term
  const removeSearchTerm = (termToRemove: string) => {
    try {
      const updatedSearches = recentSearches.filter(
        (term) => term !== termToRemove
      );
      localStorage.setItem('recentSearches', JSON.stringify(updatedSearches));
      setRecentSearches(updatedSearches);
      console.log('Removed search term:', termToRemove);
    } catch (error) {
      console.error('Error removing search term:', error);
    }
  };

  // Get recent searches from localStorage
  const getRecentSearches = (): string[] => {
    try {
      const recentSearches = localStorage.getItem('recentSearches');
      const parsedSearches = recentSearches ? JSON.parse(recentSearches) : [];
      console.log('Retrieved recent searches:', parsedSearches);
      return parsedSearches;
    } catch (error) {
      console.error('Error getting recent searches:', error);
      return [];
    }
  };

  // Save search term to localStorage
  const saveSearchTerm = (term: string) => {
    try {
      const storedSearches = getRecentSearches();
      // Add to beginning and remove duplicates
      const updatedSearches = [
        term,
        ...storedSearches.filter((s) => s !== term),
      ].slice(0, 5);
      console.log('Saving updated searches:', updatedSearches);
      localStorage.setItem('recentSearches', JSON.stringify(updatedSearches));

      // Update state to reflect changes
      setRecentSearches(updatedSearches);

      // Verify it was saved correctly
      const verifySearches = localStorage.getItem('recentSearches');
      console.log('Verification - saved searches:', verifySearches);
    } catch (error) {
      console.error('Error saving search term:', error);
    }
  };

  // Handle search submission with saving
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      // Save search term to localStorage
      saveSearchTerm(searchTerm.trim());
      // Navigate to search results
      navigate(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
      setIsActive(false);
      dispatch(toggleSearch());
    }
  };

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      {/* Search Icon Button (visible when search is not active) */}
      {!isActive && (
        <button
          onClick={toggleSearchBar}
          className="group relative p-2 rounded-xl text-neutral-700 dark:text-neutral-300 hover:bg-gradient-to-br hover:from-primary-50 hover:to-secondary-50 dark:hover:from-primary-900/20 dark:hover:to-secondary-900/20 transition-all duration-300 border border-transparent hover:border-primary-200/50 dark:hover:border-primary-700/30 overflow-hidden"
          aria-label={t('header.actions.search')}
        >
          {/* Shimmer Effect */}
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-out"></div>
          
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300 ease-out"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          
          {/* Floating dot */}
          <div className="absolute top-1 right-1 w-1 h-1 bg-primary-400 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-pulse transition-opacity duration-300 delay-100"></div>
        </button>
      )}

      {/* Expanded Search Bar */}
      {isActive && (
        <div className="absolute right-0 top-0 w-screen max-w-lg bg-white/95 dark:bg-neutral-800/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-neutral-200/50 dark:border-neutral-700/50 overflow-hidden z-50 animate-slideInFromRight">      
          {/* Animated gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary-50/50 via-white to-secondary-50/50 dark:from-primary-900/10 dark:via-neutral-800 dark:to-secondary-900/10"></div>
          <div className="relative p-6">
            <form onSubmit={handleSearchSubmit} className="relative">
              <div className="relative group">
                <input
                  ref={inputRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full py-3 pl-12 pr-16 rounded-xl border-2 border-neutral-200 dark:border-neutral-600 bg-white/80 dark:bg-neutral-700/80 backdrop-blur-sm text-neutral-900 dark:text-white focus:outline-none focus:border-primary-500 dark:focus:border-primary-400 focus:ring-4 focus:ring-primary-500/20 transition-all duration-300 placeholder:text-neutral-500 dark:placeholder:text-neutral-400"
                  autoComplete="off"
                />
                {/* Input glow effect */}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary-500/0 via-primary-400/0 to-secondary-500/0 group-focus-within:from-primary-500/20 group-focus-within:via-primary-400/10 group-focus-within:to-secondary-500/20 transition-all duration-500 pointer-events-none"></div>
              </div>
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-neutral-500 dark:text-neutral-400 transition-colors duration-300 group-focus-within:text-primary-500">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 transition-transform duration-300 group-focus-within:scale-110"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 flex space-x-2">
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="group p-1.5 rounded-lg text-neutral-500 dark:text-neutral-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-300"
                    aria-label={t('common.clear')}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 group-hover:scale-110 transition-transform duration-200"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z"
                      />
                    </svg>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setIsActive(false);
                    dispatch(toggleSearch());
                  }}
                  className="group p-1.5 rounded-lg text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-all duration-300"
                  aria-label={t('common.close')}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 group-hover:scale-110 group-hover:rotate-90 transition-all duration-300"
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
            </form>
          </div>

          {/* Search Suggestions */}
          {(suggestions.length > 0 || isFetching) &&
            debouncedSearchTerm.length > 1 && (
              <div className="relative border-t border-neutral-200/60 dark:border-neutral-700/60 max-h-80 overflow-y-auto backdrop-blur-sm">
                {/* Suggestions header */}
                <div className="px-6 py-3 bg-gradient-to-r from-neutral-50/80 via-white/50 to-neutral-50/80 dark:from-neutral-800/80 dark:via-neutral-700/50 dark:to-neutral-800/80">
                  <h4 className="text-sm font-semibold text-neutral-600 dark:text-neutral-300 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-primary-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                    </svg>
                    {i18n.language === 'vi' ? 'Gợi ý sản phẩm' : 'Product suggestions'}
                  </h4>
                </div>
                {isFetching ? (
                  <div className="p-6 text-center text-neutral-500 dark:text-neutral-400">
                    <div className="inline-flex items-center space-x-3">
                      <div className="relative">
                        <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary-200 dark:border-primary-800"></div>
                        <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary-500 border-t-transparent absolute top-0"></div>
                      </div>
                      <span className="text-sm font-medium">{i18n.language === 'vi' ? 'Đang tìm kiếm...' : 'Searching...'}</span>
                    </div>
                  </div>
                ) : isError ? (
                  <div className="p-6 text-center">
                    <div className="inline-flex items-center space-x-3 text-red-500">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm font-medium">
                        {i18n.language === 'vi'
                          ? 'Đã xảy ra lỗi khi tìm kiếm'
                          : 'An error occurred while searching'}
                      </span>
                    </div>
                  </div>
                ) : suggestions.length === 0 &&
                  debouncedSearchTerm.length > 1 ? (
                  <div className="p-6 text-center">
                    <div className="inline-flex flex-col items-center space-y-2 text-neutral-500 dark:text-neutral-400">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="text-sm font-medium">
                        {i18n.language === 'vi'
                          ? 'Không tìm thấy sản phẩm nào'
                          : 'No products found'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <ul>
                    {suggestions.map((product) => (
                      <li key={product.id}>
                        <button
                          onClick={() => handleSuggestionClick(product.id)}
                          className="group w-full text-left px-6 py-4 hover:bg-gradient-to-r hover:from-primary-50 hover:to-secondary-50 dark:hover:from-primary-900/20 dark:hover:to-secondary-900/20 transition-all duration-300 flex items-center gap-4 border-l-4 border-transparent hover:border-primary-400 relative overflow-hidden"
                        >
                          {/* Hover shimmer */}
                          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 ease-out"></div>
                          {/* Product thumbnail */}
                          {product.thumbnail && (
                            <div className="w-14 h-14 flex-shrink-0 rounded-xl overflow-hidden border-2 border-neutral-200 dark:border-neutral-700 group-hover:border-primary-300 dark:group-hover:border-primary-600 transition-all duration-300 group-hover:scale-105 relative">
                              <img
                                src={product.thumbnail}
                                alt={product.name}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                                loading="lazy"
                              />
                              <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-primary-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            </div>
                          )}

                          <div className="flex-1 relative">
                            <p className="text-neutral-900 dark:text-white font-semibold line-clamp-1 group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors duration-300">
                              {product.name}
                            </p>
                            <div className="flex items-center justify-between mt-2">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/30 group-hover:text-primary-800 dark:group-hover:text-primary-200 transition-all duration-300">
                                {product.categoryName ||
                                  product.categories?.[0]?.name}
                              </span>
                              <div className="text-right">
                                <p className="text-primary-600 dark:text-primary-400 font-bold text-lg group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors duration-300">
                                  {new Intl.NumberFormat('vi-VN', {
                                    style: 'currency',
                                    currency: 'VND',
                                    maximumFractionDigits: 0,
                                  }).format(
                                    product.variants?.[0]?.price || 
                                    product.price || 
                                    0
                                  )}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="flex-shrink-0 p-2 rounded-full bg-neutral-100 dark:bg-neutral-700 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/30 transition-all duration-300 group-hover:scale-110">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4 text-neutral-400 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-all duration-300 group-hover:translate-x-1"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5l7 7-7 7"
                              />
                            </svg>
                          </div>
                        </button>
                      </li>
                    ))}

                    {/* View all results button */}
                    {suggestions.length > 0 && (
                      <li className="border-t border-neutral-200/60 dark:border-neutral-700/60">
                        <button
                          onClick={handleSearchSubmit}
                          className="group w-full text-center px-6 py-4 bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 text-primary-700 dark:text-primary-300 font-semibold hover:from-primary-100 hover:to-secondary-100 dark:hover:from-primary-900/30 dark:hover:to-secondary-900/30 transition-all duration-300 relative overflow-hidden"
                        >
                          {/* Button shimmer */}
                          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-out"></div>
                          
                          <span className="relative flex items-center justify-center space-x-2">
                            <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                            </svg>
                            <span>{i18n.language === 'vi'
                              ? 'Xem tất cả kết quả'
                              : 'View all results'}</span>
                          </span>
                        </button>
                      </li>
                    )}
                  </ul>
                )}
              </div>
            )}

          {/* Recent Searches - implemented with localStorage */}
          {searchTerm.length === 0 && (
            <div className="relative border-t border-neutral-200/60 dark:border-neutral-700/60 p-6 bg-gradient-to-b from-neutral-50/50 to-white dark:from-neutral-800/50 dark:to-neutral-800">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-semibold text-neutral-600 dark:text-neutral-300 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-neutral-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                  {i18n.language === 'vi'
                    ? 'Tìm kiếm gần đây'
                    : 'Recent searches'}
                </h3>
                {recentSearches.length > 0 && (
                  <button
                    onClick={clearRecentSearches}
                    className="group inline-flex items-center px-3 py-1.5 text-xs font-medium text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all duration-300"
                  >
                    <svg className="w-3 h-3 mr-1 group-hover:scale-110 transition-transform duration-200" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {i18n.language === 'vi' ? 'Xóa tất cả' : 'Clear all'}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                {recentSearches.map((term, index) => (
                  <div key={term} className="group inline-flex items-center animate-fadeIn" style={{animationDelay: `${index * 100}ms`}}>
                    <button
                      onClick={() => setSearchTerm(term)}
                      className="px-4 py-2 bg-gradient-to-r from-neutral-100 to-neutral-50 dark:from-neutral-700 dark:to-neutral-600 rounded-l-xl text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:from-primary-100 hover:to-primary-50 dark:hover:from-primary-900/30 dark:hover:to-primary-800/30 hover:text-primary-700 dark:hover:text-primary-300 transition-all duration-300 border border-neutral-200 dark:border-neutral-600 border-r-0 group-hover:border-primary-300 dark:group-hover:border-primary-600"
                    >
                      <span className="flex items-center space-x-2">
                        <svg className="w-3 h-3 opacity-60" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                        </svg>
                        <span>{term}</span>
                      </span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeSearchTerm(term);
                      }}
                      className="p-2 bg-gradient-to-r from-neutral-200 to-neutral-100 dark:from-neutral-600 dark:to-neutral-500 rounded-r-xl text-neutral-500 dark:text-neutral-400 hover:from-red-100 hover:to-red-50 dark:hover:from-red-900/30 dark:hover:to-red-800/30 hover:text-red-600 dark:hover:text-red-400 transition-all duration-300 border border-neutral-200 dark:border-neutral-600 border-l-0 group-hover:border-primary-300 dark:group-hover:border-primary-600 hover:border-red-300 dark:hover:border-red-600"
                      aria-label={i18n.language === 'vi' ? 'Xóa' : 'Remove'}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-3 w-3 hover:scale-110 transition-transform duration-200"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  </div>
                ))}
                {recentSearches.length === 0 && (
                  <div className="w-full text-center py-8">
                    <div className="inline-flex flex-col items-center space-y-3 text-neutral-500 dark:text-neutral-400">
                      <svg className="w-12 h-12 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <p className="text-sm font-medium">
                        {i18n.language === 'vi'
                          ? 'Chưa có tìm kiếm nào'
                          : 'No searches yet'}
                      </p>
                      <p className="text-xs opacity-70">
                        {i18n.language === 'vi'
                          ? 'Lịch sử tìm kiếm sẽ xuất hiện ở đây'
                          : 'Your search history will appear here'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
