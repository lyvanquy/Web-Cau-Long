import React, { useState, useEffect } from 'react';

// Typing Effect Component
interface TypingEffectProps {
  text: string;
  speed?: number;
  delay?: number;
  className?: string;
  onComplete?: () => void;
}

export const TypingEffect: React.FC<TypingEffectProps> = ({
  text,
  speed = 50,
  delay = 0,
  className = '',
  onComplete
}) => {
  const [displayText, setDisplayText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsTyping(true);
      let index = 0;
      
      const typeInterval = setInterval(() => {
        if (index <= text.length) {
          setDisplayText(text.slice(0, index));
          index++;
        } else {
          clearInterval(typeInterval);
          setIsTyping(false);
          onComplete?.();
        }
      }, speed);

      return () => clearInterval(typeInterval);
    }, delay);

    return () => clearTimeout(timer);
  }, [text, speed, delay, onComplete]);

  return (
    <span className={`${className} ${isTyping ? 'border-r-2 border-blue-500 animate-pulse' : ''}`}>
      {displayText}
    </span>
  );
};

// Glowing Text Component
interface GlowingTextProps {
  children: React.ReactNode;
  className?: string;
  intensity?: 'low' | 'medium' | 'high';
}

export const GlowingText: React.FC<GlowingTextProps> = ({
  children,
  className = '',
  intensity = 'medium'
}) => {
  const getGlowClass = () => {
    switch (intensity) {
      case 'low':
        return 'text-shadow-sm animate-glow';
      case 'high':
        return 'text-shadow-glow animate-glow';
      default:
        return 'animate-glow';
    }
  };

  return (
    <span className={`${getGlowClass()} ${className}`}>
      {children}
    </span>
  );
};

// Bouncing Text Component
interface BouncingTextProps {
  text: string;
  className?: string;
  staggerDelay?: number;
}

export const BouncingText: React.FC<BouncingTextProps> = ({
  text,
  className = '',
  staggerDelay = 100
}) => {
  return (
    <span className={className}>
      {text.split('').map((char, index) => (
        <span
          key={index}
          className="inline-block animate-bounce-in"
          style={{
            animationDelay: `${index * staggerDelay}ms`,
            animationFillMode: 'both'
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
};

// Gradient Text Component
interface GradientTextProps {
  children: React.ReactNode;
  className?: string;
  from?: string;
  to?: string;
}

export const GradientText: React.FC<GradientTextProps> = ({
  children,
  className = '',
  from = 'from-blue-600',
  to = 'to-blue-800'
}) => {
  return (
    <span className={`bg-gradient-to-r ${from} ${to} bg-clip-text text-transparent ${className}`}>
      {children}
    </span>
  );
};

// Sliding Text Component
interface SlidingTextProps {
  children: React.ReactNode;
  direction?: 'left' | 'right' | 'up' | 'down';
  className?: string;
  delay?: number;
}

export const SlidingText: React.FC<SlidingTextProps> = ({
  children,
  direction = 'left',
  className = '',
  delay = 0
}) => {
  const getSlideClass = () => {
    switch (direction) {
      case 'right':
        return 'animate-slide-in-right';
      case 'up':
        return 'animate-fade-in-up';
      case 'down':
        return 'animate-slide-in-bottom';
      default:
        return 'animate-slide-in-left';
    }
  };

  return (
    <span 
      className={`${getSlideClass()} ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </span>
  );
};

// Floating Text Component
interface FloatingTextProps {
  children: React.ReactNode;
  className?: string;
}

export const FloatingText: React.FC<FloatingTextProps> = ({
  children,
  className = ''
}) => {
  return (
    <span className={`animate-float ${className}`}>
      {children}
    </span>
  );
};