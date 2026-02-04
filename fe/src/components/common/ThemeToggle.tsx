import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { setTheme } from '@/features/ui/uiSlice';

const ThemeToggle: React.FC = () => {
  const dispatch = useDispatch();
  const theme = useSelector((state: RootState) => state.ui.theme);
  const [isAnimating, setIsAnimating] = useState(false);

  const toggleTheme = () => {
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 600);
    dispatch(setTheme(theme === 'light' ? 'dark' : 'light'));
  };

  return (
    <button
      onClick={toggleTheme}
      className="group relative p-2 rounded-xl bg-gradient-to-br from-neutral-100 to-neutral-50 dark:from-neutral-800 dark:to-neutral-700 text-neutral-800 dark:text-neutral-200 hover:from-primary-100 hover:to-primary-50 dark:hover:from-primary-900/30 dark:hover:to-primary-800/20 transition-all duration-300 border border-neutral-200/50 dark:border-neutral-600/50 hover:border-primary-300/50 dark:hover:border-primary-600/50 overflow-hidden shadow-sm hover:shadow-md"
      aria-label={
        theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      }
    >
      {/* Shimmer effect */}
      <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-out"></div>
      
      {/* Background glow for theme indication */}
      <div className={`absolute inset-0 rounded-xl transition-all duration-500 ${
        theme === 'dark' 
          ? 'bg-gradient-to-br from-blue-500/10 to-purple-500/10 shadow-inner' 
          : 'bg-gradient-to-br from-yellow-400/10 to-orange-400/10 shadow-inner'
      }`}></div>

      <div className="relative z-10 flex items-center justify-center">
        {theme === 'dark' ? (
          <div className="relative">
            {/* Sun icon with rays animation */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`h-5 w-5 text-yellow-500 transition-all duration-500 group-hover:text-yellow-400 group-hover:scale-110 ${
                isAnimating ? 'animate-spin' : 'group-hover:rotate-180'
              }`}
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
                clipRule="evenodd"
              />
            </svg>
            {/* Glow effect for sun */}
            <div className="absolute inset-0 rounded-full bg-yellow-400/30 blur-md animate-pulse opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </div>
        ) : (
          <div className="relative">
            {/* Moon icon with gentle glow */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`h-5 w-5 text-blue-400 transition-all duration-500 group-hover:text-blue-300 group-hover:scale-110 ${
                isAnimating ? 'animate-pulse' : 'group-hover:-rotate-12'
              }`}
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
            </svg>
            {/* Stars effect */}
            <div className="absolute -top-1 -right-1 w-1 h-1 bg-blue-300 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-pulse transition-all duration-300 delay-100"></div>
            <div className="absolute -top-0.5 right-0.5 w-0.5 h-0.5 bg-blue-200 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-bounce transition-all duration-300 delay-200"></div>
            {/* Moonlight glow */}
            <div className="absolute inset-0 rounded-full bg-blue-400/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </div>
        )}
      </div>
      
      {/* Floating particles effect */}
      <div className="absolute inset-0 pointer-events-none">
        <div className={`absolute top-1 left-1 w-0.5 h-0.5 rounded-full transition-all duration-1000 ${
          theme === 'dark' ? 'bg-yellow-300' : 'bg-blue-300'
        } opacity-0 group-hover:opacity-100 group-hover:animate-float`}></div>
        <div className={`absolute bottom-1 right-1 w-0.5 h-0.5 rounded-full transition-all duration-1000 delay-300 ${
          theme === 'dark' ? 'bg-orange-300' : 'bg-indigo-300'
        } opacity-0 group-hover:opacity-100 group-hover:animate-float`}></div>
      </div>
    </button>
  );
};

export default ThemeToggle;