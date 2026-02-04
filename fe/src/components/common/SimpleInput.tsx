import React, { useState, forwardRef, useEffect } from 'react';

export interface SimpleInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  success?: string;
  showPasswordToggle?: boolean;
  animated?: boolean;
  glowEffect?: boolean;
  hoverLift?: boolean;
}

const SimpleInput = forwardRef<HTMLInputElement, SimpleInputProps>(
  ({ 
    label, 
    error, 
    success,
    showPasswordToggle = false, 
    animated = true,
    glowEffect = true,
    hoverLift = true,
    type = 'text', 
    className = '', 
    ...props 
  }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const [hasInteracted, setHasInteracted] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const actualType = type === 'password' && showPassword ? 'text' : type;
    
    useEffect(() => {
      if (isFocused) {
        setIsTyping(true);
        const timer = setTimeout(() => setIsTyping(false), 2000);
        return () => clearTimeout(timer);
      }
    }, [isFocused]);

    return (
      <div className="space-y-1.5">
        {/* Animated Label */}
        {label && (
          <label className={`
            block text-sm font-medium transition-all duration-300
            ${isFocused || props.value ? 'text-blue-600 dark:text-blue-400 animate-slide-in-left' : 'text-neutral-700 dark:text-neutral-300'}
            ${animated ? 'transform hover:scale-105' : ''}
          `}>
            {label}
          </label>
        )}

        {/* Input Container */}
        <div className="relative">
          <input
            ref={ref}
            type={actualType}
            onFocus={(e) => {
              setIsFocused(true);
              setHasInteracted(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              props.onBlur?.(e);
            }}
            className={`
              w-full px-4 py-3 rounded-lg border-2 transition-all duration-300
              bg-white dark:bg-neutral-800
              text-neutral-900 dark:text-neutral-100
              placeholder:text-neutral-400 dark:placeholder:text-neutral-500
              ${showPasswordToggle ? 'pr-12' : ''}
              
              
              ${!error && !success ? 'border-neutral-200 dark:border-neutral-700' : ''}
              
              
              ${isFocused && !error && !success ? (
                animated 
                  ? 'border-blue-500 ring-4 ring-blue-500/20 input-focus-animation' + (glowEffect ? ' input-glow' : '')
                  : 'border-blue-500 focus:ring-2 focus:ring-blue-500/20'
              ) : ''}
              
              
              ${error ? (
                animated 
                  ? 'border-red-500 ring-4 ring-red-500/20 input-error-animation'
                  : 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
              ) : ''}
              
              
              ${success ? (
                animated 
                  ? 'border-green-500 ring-4 ring-green-500/20 input-success-animation'
                  : 'border-green-500 focus:ring-2 focus:ring-green-500/20'
              ) : ''}
              
              
              ${hoverLift ? 'hover:shadow-lg hover:-translate-y-0.5' : ''}
              ${glowEffect && !isFocused ? 'hover:shadow-md hover:shadow-blue-500/10' : ''}
              
              
              ${isTyping && animated ? 'input-typing' : ''}
              
              ${className}
            `}
            {...props}
          />

          {/* Password Toggle */}
          {showPasswordToggle && type === 'password' && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 dark:text-neutral-500 dark:hover:text-neutral-300 transition-colors"
            >
              {showPassword ? (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L8.464 8.464M18.364 18.364L9.636 9.636" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          )}
        </div>

        {/* Status Messages */}
        <div className="min-h-[1.25rem] mt-1">
          {error && (
            <p className={`text-sm text-red-600 dark:text-red-400 flex items-center space-x-1 ${
              animated ? 'animate-slide-in-left' : ''
            }`}>
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{error}</span>
            </p>
          )}
          
          {success && !error && (
            <p className={`text-sm text-green-600 dark:text-green-400 flex items-center space-x-1 ${
              animated ? 'animate-slide-in-left' : ''
            }`}>
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>{success}</span>
            </p>
          )}
        </div>
      </div>
    );
  }
);

SimpleInput.displayName = 'SimpleInput';

export default SimpleInput;