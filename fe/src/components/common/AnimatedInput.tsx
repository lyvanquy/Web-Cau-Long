import React, { useState, forwardRef, useEffect, useRef } from 'react';

export interface AnimatedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  success?: string;
  showPasswordToggle?: boolean;
  variant?: 'default' | 'floating' | 'minimal' | 'neon';
  animationType?: 'focus' | 'glow' | 'ripple' | 'slide' | 'bounce' | 'gradient' | 'wave' | 'aurora' | 'crystal';
  glowColor?: 'blue' | 'green' | 'purple' | 'red' | 'ocean' | 'sunset' | 'forest' | 'rose' | 'aurora';
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

const AnimatedInput = forwardRef<HTMLInputElement, AnimatedInputProps>(
  ({
    label,
    error,
    success,
    showPasswordToggle = false,
    variant = 'default',
    animationType = 'focus',
    glowColor = 'blue',
    type = 'text',
    className = '',
    onFocus,
    onBlur,
    onChange,
    onKeyDown,
    ...props
  }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const [hasValue, setHasValue] = useState(false);
    const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);
    const inputRef = useRef<HTMLInputElement>(null);
    
    const actualType = type === 'password' && showPassword ? 'text' : type;

    useEffect(() => {
      setHasValue(Boolean(props.value && props.value.toString().length > 0));
    }, [props.value]);

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      
      if (animationType === 'ripple') {
        const rect = e.target.getBoundingClientRect();
        const x = Math.random() * rect.width;
        const y = Math.random() * rect.height;
        const newRipple = { id: Date.now(), x, y };
        setRipples(prev => [...prev, newRipple]);
        
        setTimeout(() => {
          setRipples(prev => prev.filter(r => r.id !== newRipple.id));
        }, 600);
      }
      
      onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      onBlur?.(e);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setHasValue(Boolean(e.target.value.length));
      onChange?.(e);
    };

    // Enhanced Color schemes with gradients and harmonious colors
    const colorSchemes = {
      blue: {
        border: 'border-blue-500',
        ring: 'ring-blue-500/20',
        text: 'text-blue-600',
        glow: 'shadow-blue-500/25',
        gradient: 'from-blue-400 to-blue-600'
      },
      green: {
        border: 'border-emerald-500',
        ring: 'ring-emerald-500/20', 
        text: 'text-emerald-600',
        glow: 'shadow-emerald-500/25',
        gradient: 'from-emerald-400 to-teal-500'
      },
      purple: {
        border: 'border-violet-500',
        ring: 'ring-violet-500/20',
        text: 'text-violet-600', 
        glow: 'shadow-violet-500/25',
        gradient: 'from-violet-400 to-purple-600'
      },
      red: {
        border: 'border-rose-500',
        ring: 'ring-rose-500/20',
        text: 'text-rose-600',
        glow: 'shadow-rose-500/25',
        gradient: 'from-rose-400 to-pink-500'
      },
      ocean: {
        border: 'border-cyan-500',
        ring: 'ring-cyan-500/20',
        text: 'text-cyan-600',
        glow: 'shadow-cyan-500/25',
        gradient: 'from-cyan-400 via-teal-500 to-blue-500'
      },
      sunset: {
        border: 'border-orange-500',
        ring: 'ring-orange-500/20',
        text: 'text-orange-600',
        glow: 'shadow-orange-500/25',
        gradient: 'from-orange-400 via-pink-500 to-red-500'
      },
      forest: {
        border: 'border-green-600',
        ring: 'ring-green-600/20',
        text: 'text-green-700',
        glow: 'shadow-green-600/25',
        gradient: 'from-green-500 via-emerald-600 to-teal-600'
      },
      rose: {
        border: 'border-pink-500',
        ring: 'ring-pink-500/20',
        text: 'text-pink-600',
        glow: 'shadow-pink-500/25',
        gradient: 'from-pink-400 via-rose-500 to-red-400'
      },
      aurora: {
        border: 'border-indigo-500',
        ring: 'ring-indigo-500/20',
        text: 'text-indigo-600',
        glow: 'shadow-indigo-500/25',
        gradient: 'from-indigo-400 via-purple-500 to-pink-500'
      }
    };

    const currentColor = error ? colorSchemes.red : success ? colorSchemes.green : colorSchemes[glowColor] || colorSchemes.blue;

    // Base input classes
    const baseClasses = `
      w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 ease-out
      bg-white dark:bg-neutral-800
      text-neutral-900 dark:text-neutral-100
      placeholder:text-neutral-400 dark:placeholder:text-neutral-500
      focus:outline-none
      ${showPasswordToggle ? 'pr-12' : ''}
    `;

    // Enhanced Animation-specific classes with new beautiful effects
    const getAnimationClasses = () => {
      const base = 'border-neutral-200 dark:border-neutral-700 transition-all duration-300 ease-out';
      
      switch (animationType) {
        case 'glow':
          return `
            ${base}
            ${isFocused ? `${currentColor.border} ring-4 ${currentColor.ring} shadow-xl ${currentColor.glow} shadow-${glowColor}-400/30` : ''}
            hover:shadow-lg hover:${currentColor.glow} hover:shadow-${glowColor}-300/20
          `;
        case 'ripple':
          return `
            ${base} relative overflow-hidden
            ${isFocused ? `${currentColor.border} ring-4 ${currentColor.ring} shadow-lg` : ''}
          `;
        case 'slide':
          return `
            ${base}
            ${isFocused ? `${currentColor.border} ring-4 ${currentColor.ring} transform scale-105 shadow-lg` : ''}
            hover:transform hover:scale-102 hover:shadow-md
          `;
        case 'bounce':
          return `
            ${base}
            ${isFocused ? `${currentColor.border} ring-4 ${currentColor.ring} animate-bounce-in shadow-lg` : ''}
          `;
        case 'gradient':
          return `
            ${base} relative bg-gradient-to-r ${isFocused ? currentColor.gradient : 'from-transparent to-transparent'} p-[2px] rounded-lg
            ${isFocused ? 'shadow-xl' : ''}
          `;
        case 'wave':
          return `
            ${base} relative
            ${isFocused ? `${currentColor.border} ring-4 ${currentColor.ring} shadow-2xl animate-pulse` : ''}
            hover:shadow-lg transition-all duration-500
          `;
        case 'aurora':
          return `
            ${base}
            ${isFocused 
              ? `border-cyan-500 ring-4 ring-cyan-500/20 shadow-2xl shadow-cyan-500/40` 
              : 'border-neutral-200 dark:border-neutral-700'
            }
            hover:shadow-lg hover:shadow-cyan-400/20
            focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/20 focus:outline-none
          `;
        case 'crystal':
          return `
            ${base} backdrop-blur-sm bg-white/80 dark:bg-neutral-800/80
            ${isFocused ? `${currentColor.border} ring-4 ${currentColor.ring} shadow-2xl backdrop-blur-md bg-white/90 dark:bg-neutral-800/90` : ''}
            hover:backdrop-blur-md hover:bg-white/85 dark:hover:bg-neutral-800/85
          `;
        default:
          return `
            ${base}
            ${isFocused ? `${currentColor.border} ring-4 ${currentColor.ring} shadow-lg` : ''}
          `;
      }
    };

    // Variant-specific styling
    const getVariantClasses = () => {
      switch (variant) {
        case 'floating':
          return hasValue || isFocused ? 'pt-6 pb-2' : 'py-4';
        case 'minimal':
          return 'border-0 border-b-2 rounded-none px-0 focus:ring-0';
        case 'neon':
          return `
            bg-black/90 border-cyan-400 text-cyan-400
            ${isFocused ? 'shadow-lg shadow-cyan-400/50 animate-pulse' : ''}
          `;
        default:
          return '';
      }
    };

    // Floating label classes
    const floatingLabelClasses = `
      absolute left-4 transition-all duration-200 ease-out pointer-events-none
      ${hasValue || isFocused
        ? `top-2 text-xs ${currentColor.text} transform -translate-y-1`
        : 'top-1/2 -translate-y-1/2 text-base text-neutral-400 dark:text-neutral-500'
      }
    `;

    return (
      <div className="space-y-2">
        {/* Standard Label */}
        {label && variant !== 'floating' && (
          <label className={`
            block text-sm font-medium transition-all duration-200
            ${isFocused ? currentColor.text : 'text-neutral-700 dark:text-neutral-300'}
            ${animationType === 'bounce' && isFocused ? 'animate-bounce-in' : ''}
          `}>
            {label}
          </label>
        )}

        {/* Input Container */}
        <div className="relative">
          {/* Ripple Effects */}
          {animationType === 'ripple' && ripples.map(ripple => (
            <div
              key={ripple.id}
              className="absolute pointer-events-none"
              style={{
                left: ripple.x,
                top: ripple.y,
                transform: 'translate(-50%, -50%)'
              }}
            >
              <div className={`
                w-2 h-2 rounded-full animate-ping
                ${currentColor.text.replace('text-', 'bg-')}
              `} />
            </div>
          ))}

          <input
            ref={ref || inputRef}
            type={actualType}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleChange}
            onKeyDown={onKeyDown}
            placeholder={variant === 'floating' ? '' : props.placeholder}
            className={`
              ${baseClasses}
              ${getAnimationClasses()}
              ${getVariantClasses()}
              ${className}
            `}
            {...(variant === 'floating' ? { ...props, placeholder: '' } : props)}
          />

          {/* Floating Label */}
          {label && variant === 'floating' && (
            <label className={floatingLabelClasses}>
              {label}
            </label>
          )}

          {/* Password Toggle */}
          {showPasswordToggle && type === 'password' && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={`
                absolute right-3 top-1/2 -translate-y-1/2 
                text-neutral-400 hover:${currentColor.text} 
                transition-colors duration-200
                ${animationType === 'bounce' ? 'hover:animate-bounce' : ''}
              `}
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
        <div className="min-h-[1.25rem]">
          {error && (
            <p className={`
              text-sm text-red-600 dark:text-red-400 flex items-center space-x-1
              ${animationType === 'slide' ? 'animate-slide-in-left' : 'animate-fade-in-up'}
            `}>
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{error}</span>
            </p>
          )}
          
          {success && !error && (
            <p className={`
              text-sm text-green-600 dark:text-green-400 flex items-center space-x-1
              ${animationType === 'slide' ? 'animate-slide-in-left' : 'animate-fade-in-up'}
            `}>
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

AnimatedInput.displayName = 'AnimatedInput';

export default AnimatedInput;