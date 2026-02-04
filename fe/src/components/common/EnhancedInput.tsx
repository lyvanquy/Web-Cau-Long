import React, { useState, forwardRef, useId } from 'react';
// Simple SVG icons to avoid display issues

export interface EnhancedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  success?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  variant?: 'default' | 'floating' | 'filled';
  size?: 'sm' | 'md' | 'lg';
  showPasswordToggle?: boolean;
  loading?: boolean;
  onClear?: () => void;
}

const EnhancedInput = forwardRef<HTMLInputElement, EnhancedInputProps>(
  ({
    label,
    error,
    success,
    hint,
    leftIcon,
    rightIcon,
    variant = 'default',
    size = 'md',
    showPasswordToggle = false,
    loading = false,
    onClear,
    className = '',
    type = 'text',
    placeholder,
    value,
    disabled,
    required,
    ...props
  }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const id = useId();
    const inputId = props.id || id;

    const actualType = type === 'password' && showPassword ? 'text' : type;
    const hasValue = Boolean(value && value.toString().length > 0);
    const hasError = Boolean(error);
    const hasSuccess = Boolean(success);

    // Size variants
    const sizeClasses = {
      sm: 'h-10 text-sm px-3',
      md: 'h-12 text-base px-4',
      lg: 'h-14 text-lg px-5'
    };

    // Base input classes
    const baseInputClasses = `
      w-full rounded-lg border-2 transition-all duration-200 ease-out
      bg-white dark:bg-neutral-800
      placeholder:text-neutral-400 dark:placeholder:text-neutral-500
      focus:outline-none focus:ring-0
      disabled:opacity-50 disabled:cursor-not-allowed
      ${sizeClasses[size]}
    `;

    // State-based classes
    const stateClasses = hasError
      ? 'border-red-300 focus:border-red-500 focus:shadow-error'
      : hasSuccess
      ? 'border-green-300 focus:border-green-500 focus:shadow-success'
      : 'border-neutral-200 dark:border-neutral-700 focus:border-primary-500 focus:shadow-primary';

    // Variant-specific classes
    const variantClasses = {
      default: '',
      floating: hasValue || isFocused ? 'pt-6 pb-2' : 'py-4',
      filled: 'bg-neutral-50 dark:bg-neutral-900 border-transparent focus:bg-white dark:focus:bg-neutral-800'
    };

    // Label classes for floating variant
    const floatingLabelClasses = `
      absolute transition-all duration-200 ease-out pointer-events-none
      ${leftIcon ? 'left-10' : 'left-4'}
      ${hasValue || isFocused
        ? 'top-2 text-xs text-blue-600 dark:text-blue-400'
        : `top-1/2 -translate-y-1/2 ${size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-base'} text-neutral-500`
      }
    `;

    return (
      <div className="space-y-1">
        {/* Standard Label */}
        {label && variant !== 'floating' && (
          <label 
            htmlFor={inputId}
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            {label}
            {required && (
              <span className="text-red-500 ml-1" aria-label="required">*</span>
            )}
          </label>
        )}

        {/* Input Container */}
        <div className="relative">
          {/* Left Icon */}
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 dark:text-neutral-500">
              {leftIcon}
            </div>
          )}

          {/* Input Field */}
          <input
            ref={ref}
            id={inputId}
            type={actualType}
            value={value}
            placeholder={variant === 'floating' ? '' : placeholder}
            disabled={disabled || loading}
            required={required}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className={`
              ${baseInputClasses}
              ${stateClasses}
              ${variantClasses[variant]}
              ${leftIcon ? 'pl-12' : ''}
              ${(rightIcon || showPasswordToggle || onClear || loading) ? 'pr-10' : ''}
              ${className}
            `}
            {...props}
          />

          {/* Floating Label */}
          {label && variant === 'floating' && (
            <label 
              htmlFor={inputId}
              className={floatingLabelClasses}
            >
              {label}
              {required && (
                <span className="text-red-500 ml-1" aria-label="required">*</span>
              )}
            </label>
          )}

          {/* Right Side Icons */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center space-x-1">
            {/* Loading Spinner */}
            {loading && (
              <div className="animate-spin h-4 w-4 border-2 border-primary-200 border-t-primary-600 rounded-full" />
            )}

            {/* Clear Button */}
            {onClear && hasValue && !loading && (
              <button
                type="button"
                onClick={onClear}
                className="text-neutral-400 hover:text-neutral-600 dark:text-neutral-500 dark:hover:text-neutral-300 transition-colors"
                aria-label="Clear input"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}

            {/* Password Toggle */}
            {showPasswordToggle && type === 'password' && !loading && (
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-neutral-400 hover:text-neutral-600 dark:text-neutral-500 dark:hover:text-neutral-300 transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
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

            {/* Success Icon */}
            {hasSuccess && !loading && (
              <svg className="h-5 w-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}

            {/* Error Icon */}
            {hasError && !loading && (
              <svg className="h-5 w-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            )}

            {/* Custom Right Icon */}
            {rightIcon && !loading && !hasError && !hasSuccess && (
              <div className="text-neutral-400 dark:text-neutral-500">
                {rightIcon}
              </div>
            )}
          </div>
        </div>

        {/* Helper Text */}
        <div className="min-h-[1.25rem]">
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400 animate-fade-in-up">
              {error}
            </p>
          )}
          {success && !error && (
            <p className="text-sm text-green-600 dark:text-green-400 animate-fade-in-up">
              {success}
            </p>
          )}
          {hint && !error && !success && (
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              {hint}
            </p>
          )}
        </div>
      </div>
    );
  }
);

EnhancedInput.displayName = 'EnhancedInput';

export default EnhancedInput;