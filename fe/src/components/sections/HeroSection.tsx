import React, { useState, useRef, useCallback, useEffect } from "react";

interface HeroSectionProps {
    onShopNowClick?: () => void;
    onBrowseCategoriesClick?: () => void;
}

const HERO_BANNERS = [
    {
        id: 1,
        image: "https://oregonbadminton.com/cdn/shop/files/astrox88_SD_key_visual_846_2048x.png?v=1711080600",
    },
    {
        id: 2,
        image: "https://cdn.shopvnb.com/uploads/images/bai_viet/hinh-nen-cau-long-4k-2-1737333159.webp",
    },
    {
        id: 3,
        image: "https://cdn.shopvnb.com/img/1920x640/uploads/slider/1000z-launch-website-banner_1695177885.webp",
    },
];

const HeroSection: React.FC<HeroSectionProps> = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const startPositionRef = useRef<{ x: number; y: number } | null>(null);
    const isDraggingRef = useRef(false);

    const goToSlide = useCallback(
        (index: number) => {
            if (isTransitioning) return;
            setIsTransitioning(true);
            setCurrentSlide(index);
            setTimeout(() => setIsTransitioning(false), 500);
        },
        [isTransitioning]
    );

    const nextSlide = useCallback(() => {
        const next = (currentSlide + 1) % HERO_BANNERS.length;
        goToSlide(next);
    }, [currentSlide, goToSlide]);

    const prevSlide = useCallback(() => {
        const prev =
            currentSlide === 0 ? HERO_BANNERS.length - 1 : currentSlide - 1;
        goToSlide(prev);
    }, [currentSlide, goToSlide]);

    // Touch and Mouse Events
    const handleStart = useCallback((clientX: number, clientY: number) => {
        startPositionRef.current = { x: clientX, y: clientY };
        isDraggingRef.current = false;
    }, []);

    const handleEnd = useCallback(
        (clientX: number, clientY: number) => {
            if (!startPositionRef.current) return;

            const deltaX = clientX - startPositionRef.current.x;
            const deltaY = clientY - startPositionRef.current.y;
            const threshold = 50;

            // Check if it's a horizontal swipe (not vertical scroll)
            if (
                Math.abs(deltaX) > Math.abs(deltaY) &&
                Math.abs(deltaX) > threshold
            ) {
                if (deltaX > 0) {
                    prevSlide(); // Swipe right -> previous slide
                } else {
                    nextSlide(); // Swipe left -> next slide
                }
            }

            startPositionRef.current = null;
            isDraggingRef.current = false;
        },
        [nextSlide, prevSlide]
    );

    // Touch Events
    const handleTouchStart = (e: React.TouchEvent) => {
        const touch = e.touches[0];
        handleStart(touch.clientX, touch.clientY);
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        const touch = e.changedTouches[0];
        handleEnd(touch.clientX, touch.clientY);
    };

    // Mouse Events
    const handleMouseDown = (e: React.MouseEvent) => {
        handleStart(e.clientX, e.clientY);
        isDraggingRef.current = true;
    };

    const handleMouseUp = (e: React.MouseEvent) => {
        if (isDraggingRef.current) {
            handleEnd(e.clientX, e.clientY);
        }
    };

    const handleMouseLeave = (e: React.MouseEvent) => {
        if (isDraggingRef.current) {
            handleEnd(e.clientX, e.clientY);
        }
    };

    // Auto-play functionality
    useEffect(() => {
        if (isPaused) return;

        const interval = setInterval(() => {
            nextSlide();
        }, 4000); // Auto-advance every 4 seconds

        return () => clearInterval(interval);
    }, [nextSlide, isPaused]);

    // Pause on hover
    const handleMouseEnter = () => setIsPaused(true);
    const handleMouseLeaveContainer = () => setIsPaused(false);

    return (
        <section className="relative w-full h-[400px] md:h-[500px] lg:h-[600px] overflow-hidden">
            {/* Banner Container */}
            <div
                ref={containerRef}
                className="relative w-full h-full cursor-grab active:cursor-grabbing select-none"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                onMouseDown={handleMouseDown}
                onMouseUp={handleMouseUp}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={(e) => {
                    handleMouseLeave(e);
                    handleMouseLeaveContainer();
                }}
                style={{ touchAction: "pan-y" }} // Allow vertical scroll but capture horizontal
            >
                {HERO_BANNERS.map((banner, index) => (
                    <div
                        key={banner.id}
                        className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
                            index === currentSlide ? "opacity-100" : "opacity-0"
                        }`}
                    >
                        <img
                            src={banner.image}
                            alt={`Banner ${banner.id}`}
                            className="w-full h-full object-cover object-center pointer-events-none"
                            loading={index === 0 ? "eager" : "lazy"}
                            draggable={false}
                        />
                    </div>
                ))}
            </div>

            {/* Navigation Arrows */}
            <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 z-20 bg-black/30 hover:bg-black/50 text-white p-2 rounded-full transition-all duration-200 backdrop-blur-sm"
                aria-label="Previous slide"
            >
                <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 19l-7-7 7-7"
                    />
                </svg>
            </button>

            <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 z-20 bg-black/30 hover:bg-black/50 text-white p-2 rounded-full transition-all duration-200 backdrop-blur-sm"
                aria-label="Next slide"
            >
                <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                    />
                </svg>
            </button>

            {/* Slide Indicators */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2 z-10">
                {HERO_BANNERS.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => goToSlide(index)}
                        className={`w-3 h-3 rounded-full transition-all duration-300 hover:scale-110 ${
                            index === currentSlide
                                ? "bg-white"
                                : "bg-white/50 hover:bg-white/70"
                        }`}
                        aria-label={`Go to slide ${index + 1}`}
                    />
                ))}
            </div>
        </section>
    );
};

// Combined Hero Component - No features section
const HeroWithFeatures: React.FC<HeroSectionProps> = (props) => {
    return <HeroSection {...props} />;
};

export default HeroWithFeatures;
