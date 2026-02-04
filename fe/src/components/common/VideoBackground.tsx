import React, { useRef, useEffect } from 'react';

interface VideoBackgroundProps {
  videoSrc: string;
  fallbackImage?: string;
  overlay?: boolean;
  overlayOpacity?: number;
  className?: string;
  brightness?: number;
}

const VideoBackground: React.FC<VideoBackgroundProps> = ({
  videoSrc,
  fallbackImage,
  overlay = true,
  overlayOpacity = 0.3,
  className = '',
  brightness = 1.2
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      // Ensure video plays on load
      video.muted = true;
      video.play().catch(error => {
        console.log('Video autoplay failed:', error);
      });
    }
  }, []);

  return (
    <div className={`fixed inset-0 -z-10 overflow-hidden ${className}`}>
      {/* Video Element */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ 
          filter: `brightness(${brightness}) contrast(1.1) saturate(1.2)` 
        }}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onError={(e) => {
          console.error('Video failed to load:', e);
        }}
      >
        <source src={videoSrc} type="video/mp4" />
        {/* Fallback image if video fails */}
        {fallbackImage && (
          <img 
            src={fallbackImage} 
            alt="Background"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
      </video>

      {/* Subtle Overlay for text readability */}
      {overlay && (
        <div 
          className="absolute inset-0"
          style={{ 
            background: `linear-gradient(135deg, 
              rgba(30, 58, 138, ${overlayOpacity * 0.4}) 0%, 
              rgba(0, 0, 0, ${overlayOpacity * 0.6}) 50%, 
              rgba(30, 64, 175, ${overlayOpacity * 0.3}) 100%)`
          }}
        />
      )}
    </div>
  );
};

export default VideoBackground;