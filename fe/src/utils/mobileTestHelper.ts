/**
 * Mobile Test Helper Utility
 * 
 * Provides utilities to test and debug mobile responsive layouts
 */

export interface MobileBreakpoints {
  xs: number;     // Extra small phones (320px - 374px)
  sm: number;     // Small phones (375px - 639px)  
  md: number;     // Tablets (640px - 767px)
  lg: number;     // Desktop (768px+)
}

export const MOBILE_BREAKPOINTS: MobileBreakpoints = {
  xs: 320,        // iPhone SE, small Android
  sm: 640,        // iPhone 12/13/14, standard phones
  md: 768,        // iPad portrait, small tablets
  lg: 1024,       // iPad landscape, desktop
};

/**
 * Get current screen size category
 */
export const getCurrentBreakpoint = (): keyof MobileBreakpoints => {
  if (typeof window === 'undefined') return 'lg';
  
  const width = window.innerWidth;
  
  if (width < MOBILE_BREAKPOINTS.sm) return 'xs';
  if (width < MOBILE_BREAKPOINTS.md) return 'sm';
  if (width < MOBILE_BREAKPOINTS.lg) return 'md';
  return 'lg';
};

/**
 * Check if current screen is mobile
 */
export const isMobileScreen = (): boolean => {
  const breakpoint = getCurrentBreakpoint();
  return breakpoint === 'xs' || breakpoint === 'sm';
};

/**
 * Get responsive values based on current screen
 */
export const getResponsiveValue = <T>(values: {
  xs?: T;
  sm?: T;
  md?: T;
  lg?: T;
  default: T;
}): T => {
  const breakpoint = getCurrentBreakpoint();
  return values[breakpoint] || values.default;
};

/**
 * Auth form responsive config
 */
export const getAuthFormConfig = () => {
  const breakpoint = getCurrentBreakpoint();
  
  return {
    containerMaxWidth: {
      xs: '320px',      // Very narrow on small phones
      sm: '384px',      // Standard mobile width
      md: '448px',      // Tablet width
      lg: '512px',      // Desktop width
    }[breakpoint],
    
    padding: {
      xs: '12px',       // Minimal padding on small screens
      sm: '16px',       // Standard mobile padding
      md: '24px',       // Tablet padding  
      lg: '32px',       // Desktop padding
    }[breakpoint],
    
    fieldSpacing: {
      xs: '8px',        // Tight spacing on small screens
      sm: '16px',       // Standard spacing
      md: '20px',       // More breathing room
      lg: '24px',       // Desktop spacing
    }[breakpoint],
    
    headerIconSize: {
      xs: '48px',       // Smaller icon on mobile
      sm: '56px',       // Standard mobile size
      md: '64px',       // Tablet size
      lg: '72px',       // Desktop size
    }[breakpoint],
    
    fontSize: {
      xs: {
        title: '20px',
        body: '14px',
        small: '12px'
      },
      sm: {
        title: '24px', 
        body: '16px',
        small: '14px'
      },
      md: {
        title: '28px',
        body: '16px', 
        small: '14px'
      },
      lg: {
        title: '32px',
        body: '18px',
        small: '16px'
      }
    }[breakpoint],
    
    useSingleColumn: breakpoint === 'xs', // Force single column on extra small screens
  };
};

/**
 * Debug current responsive state
 */
export const debugResponsive = () => {
  if (typeof window === 'undefined') return;
  
  const width = window.innerWidth;
  const height = window.innerHeight;
  const breakpoint = getCurrentBreakpoint();
  const isMobile = isMobileScreen();
  
  console.group('📱 Mobile Responsive Debug');
  console.log('Screen Size:', `${width}x${height}`);
  console.log('Current Breakpoint:', breakpoint);
  console.log('Is Mobile:', isMobile);
  console.log('Auth Form Config:', getAuthFormConfig());
  console.groupEnd();
};

// Auto-debug on window resize (development only)
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  let resizeTimeout: NodeJS.Timeout;
  
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      debugResponsive();
    }, 100);
  });
}