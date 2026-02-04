import React, { useState, useEffect } from 'react';

interface AnimatedTextProps {
  text: string;
  animation?: 'typewriter' | 'fadeIn' | 'slideIn' | 'glow' | 'bounce';
  delay?: number;
  className?: string;
  speed?: number;
}

const AnimatedText: React.FC<AnimatedTextProps> = ({ 
  text, 
  animation = 'fadeIn', 
  delay = 0,
  className = '',
  speed = 50 
}) => {
  const [displayText, setDisplayText] = useState('');
  const [showCursor, setShowCursor] = useState(true);

  useEffect(() => {
    if (animation === 'typewriter') {
      const timer = setTimeout(() => {
        let index = 0;
        const interval = setInterval(() => {
          if (index <= text.length) {
            setDisplayText(text.slice(0, index));
            index++;
          } else {
            clearInterval(interval);
            // Hide cursor after typing is done
            setTimeout(() => setShowCursor(false), 1000);
          }
        }, speed);

        return () => clearInterval(interval);
      }, delay);

      return () => clearTimeout(timer);
    }
  }, [text, animation, delay, speed]);

  const getAnimationClass = () => {
    switch (animation) {
      case 'typewriter':
        return showCursor ? 'border-r-2 border-blue-500' : '';
      case 'fadeIn':
        return 'animate-fade-in-up';
      case 'slideIn':
        return 'animate-slide-in-left';
      case 'glow':
        return 'animate-glow';
      case 'bounce':
        return 'animate-bounce-in';
      default:
        return '';
    }
  };

  return (
    <span 
      className={`${getAnimationClass()} ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {animation === 'typewriter' ? displayText : text}
    </span>
  );
};

export default AnimatedText;