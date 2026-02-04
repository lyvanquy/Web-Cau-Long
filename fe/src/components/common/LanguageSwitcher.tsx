import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface Language {
  code: string;
  name: string;
  flag: string;
}

const languages: Language[] = [
  { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
];

const LanguageSwitcher: React.FC = () => {
  const { i18n, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLanguage =
    languages.find((lang) => lang.code === i18n.language) || languages[0];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLanguageChange = (languageCode: string) => {
    i18n.changeLanguage(languageCode);
    localStorage.setItem('language', languageCode);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group relative p-2 rounded-xl bg-gradient-to-br from-neutral-100 to-neutral-50 dark:from-neutral-800 dark:to-neutral-700 text-neutral-700 dark:text-neutral-300 hover:from-primary-100 hover:to-primary-50 dark:hover:from-primary-900/30 dark:hover:to-primary-800/20 transition-all duration-300 border border-neutral-200/50 dark:border-neutral-600/50 hover:border-primary-300/50 dark:hover:border-primary-600/50 overflow-hidden shadow-sm hover:shadow-md flex items-center space-x-2"
        aria-label={t('header.actions.changeLanguage')}
        title={t('header.actions.changeLanguage')}
      >
        {/* Shimmer effect */}
        <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-out"></div>
        
        {/* Flag with enhanced styling */}
        <div className="relative z-10 flex items-center space-x-2">
          <div className="relative">
            <span className="text-lg group-hover:scale-110 transition-transform duration-300 drop-shadow-sm">
              {currentLanguage.flag}
            </span>
            {/* Flag glow effect */}
            <div className="absolute inset-0 rounded-full bg-primary-400/20 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </div>
          
          {/* Language code indicator */}
          <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-300 uppercase tracking-wide">
            {currentLanguage.code}
          </span>
          
          {/* Enhanced dropdown arrow */}
          <div className="relative">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`h-3 w-3 transition-all duration-300 group-hover:text-primary-600 dark:group-hover:text-primary-400 ${
                isOpen ? 'rotate-180 scale-110' : 'group-hover:scale-110'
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
        </div>
      </button>

      {/* Enhanced Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-3 w-48 bg-white/95 dark:bg-neutral-800/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-neutral-200/50 dark:border-neutral-700/50 py-2 z-50 overflow-hidden animate-slideInTop">
          {/* Dropdown background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary-50/30 via-white to-secondary-50/30 dark:from-primary-900/10 dark:via-neutral-800 dark:to-secondary-900/10"></div>
          
          {/* Header */}
          <div className="relative px-4 py-2 border-b border-neutral-200/60 dark:border-neutral-700/60">
            <h4 className="text-xs font-semibold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider flex items-center">
              <svg className="w-3 h-3 mr-2 text-primary-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7 2a1 1 0 011 1v1h3a1 1 0 110 2H9.578a18.87 18.87 0 01-1.724 4.78c.29.354.596.696.914 1.026a1 1 0 11-1.44 1.389c-.188-.196-.373-.396-.554-.6a19.098 19.098 0 01-3.107 3.567 1 1 0 01-1.334-1.49 17.087 17.087 0 003.13-3.733 18.992 18.992 0 01-1.487-2.494 1 1 0 111.79-.89c.234.47.489.928.764 1.372.417-.934.752-1.913.997-2.927H3a1 1 0 110-2h3V3a1 1 0 011-1zm6 6a1 1 0 01.894.553l2.991 5.982a.869.869 0 01.02.037l.99 1.98a1 1 0 11-1.79.895L15.383 16h-4.764l-.724 1.447a1 1 0 11-1.788-.894l.99-1.98.019-.038 2.99-5.982A1 1 0 0113 8zm-1.382 6h2.764L13 11.236 11.618 14z" clipRule="evenodd" />
              </svg>
{t('header.actions.changeLanguage')}
            </h4>
          </div>
          <div className="relative py-1">
            {languages.map((language, index) => (
              <button
                key={language.code}
                onClick={() => handleLanguageChange(language.code)}
                className={`group relative w-full px-4 py-3 text-left text-sm transition-all duration-300 flex items-center space-x-3 overflow-hidden ${
                  currentLanguage.code === language.code
                    ? 'text-primary-700 dark:text-primary-300 bg-gradient-to-r from-primary-100 to-primary-50 dark:from-primary-900/30 dark:to-primary-800/20 border-l-4 border-primary-500'
                    : 'text-neutral-700 dark:text-neutral-300 hover:bg-gradient-to-r hover:from-primary-50 hover:to-secondary-50 dark:hover:from-primary-900/20 dark:hover:to-secondary-900/20 border-l-4 border-transparent hover:border-primary-300'
                }`}
                style={{animationDelay: `${index * 100}ms`}}
              >
                {/* Hover shimmer effect */}
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 ease-out"></div>
                
                {/* Flag container with enhanced styling */}
                <div className="relative flex-shrink-0">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neutral-100 to-neutral-50 dark:from-neutral-700 dark:to-neutral-600 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 border border-neutral-200 dark:border-neutral-600">
                    <span className="text-lg drop-shadow-sm">{language.flag}</span>
                  </div>
                  {currentLanguage.code === language.code && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-br from-green-400 to-green-500 rounded-full border-2 border-white dark:border-neutral-800 animate-pulse"></div>
                  )}
                </div>
                
                {/* Language info */}
                <div className="flex-1">
                  <div className="font-semibold group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors duration-300">
                    {language.name}
                  </div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                    {language.code}
                  </div>
                </div>
                
                {/* Selection indicator */}
                {currentLanguage.code === language.code ? (
                  <div className="flex-shrink-0 p-1 rounded-full bg-gradient-to-br from-green-100 to-green-50 dark:from-green-900/30 dark:to-green-800/20">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 text-green-600 dark:text-green-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                ) : (
                  <div className="flex-shrink-0 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 text-primary-500 transform group-hover:translate-x-1 transition-transform duration-300"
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
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;
