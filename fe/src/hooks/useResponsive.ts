import { useState, useEffect } from 'react';

interface BreakpointConfig {
  sm: number;
  md: number;
  lg: number;
  xl: number;
  '2xl': number;
}

const breakpoints: BreakpointConfig = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
};

export const useResponsive = () => {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768,
  });

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    
    if (typeof window === 'undefined') return;

    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    
    // Initial size
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = isMounted && windowSize.width < breakpoints.sm;
  const isTablet = isMounted && windowSize.width >= breakpoints.sm && windowSize.width < breakpoints.lg;
  const isDesktop = isMounted && windowSize.width >= breakpoints.lg;
  
  const isSmallScreen = isMounted && windowSize.width < breakpoints.md;
  const isMediumScreen = isMounted && windowSize.width >= breakpoints.md && windowSize.width < breakpoints.xl;
  const isLargeScreen = isMounted && windowSize.width >= breakpoints.xl;

  // Chart specific responsive values
  const getChartResponsiveConfig = () => {
    if (!isMounted) {
      return {
        height: 320,
        tickFontSize: 12,
        axisWidth: 60,
        margin: { top: 20, right: 30, left: 20, bottom: 5 },
        showFullLabels: true,
        textRotation: 0,
      };
    }

    if (isMobile) {
      return {
        height: 256, // h-64
        tickFontSize: 10,
        axisWidth: 35,
        margin: { top: 15, right: 20, left: 15, bottom: 40 },
        showFullLabels: false,
        textRotation: -45,
      };
    }

    if (isTablet) {
      return {
        height: 280,
        tickFontSize: 11,
        axisWidth: 45,
        margin: { top: 20, right: 25, left: 20, bottom: 30 },
        showFullLabels: true,
        textRotation: -30,
      };
    }

    return {
      height: 320, // h-80
      tickFontSize: 12,
      axisWidth: 60,
      margin: { top: 20, right: 30, left: 20, bottom: 5 },
      showFullLabels: true,
      textRotation: 0,
    };
  };

  return {
    windowSize,
    isMobile,
    isTablet,
    isDesktop,
    isSmallScreen,
    isMediumScreen,
    isLargeScreen,
    isMounted,
    breakpoints,
    getChartResponsiveConfig,
  };
};

export default useResponsive;