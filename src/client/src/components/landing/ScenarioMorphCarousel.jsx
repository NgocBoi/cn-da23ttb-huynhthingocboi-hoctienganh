import React, { useState, useEffect, useRef, useCallback } from 'react';

const VISIBLE_OFFSETS = [-3, -2, -1, 0, 1, 2, 3];

const SPRING_TRANSITION =
  'transform 520ms cubic-bezier(0.22, 1.15, 0.36, 1), width 520ms cubic-bezier(0.22, 1.15, 0.36, 1), height 520ms cubic-bezier(0.22, 1.15, 0.36, 1), opacity 380ms ease-out';

const CONTENT_TRANSITION =
  'transform 480ms cubic-bezier(0.22, 1.12, 0.36, 1), opacity 320ms ease-out';

export default function ScenarioMorphCarousel({
  scenarios = [],
  onSelectScenario,
  autoPlayInterval = 5000,
  pauseOnHover = true
}) {
  const containerRef = useRef(null);
  const animationFrameRef = useRef(null);
  const lastTimeRef = useRef(null);
  const elapsedRef = useRef(0);

  const items = scenarios.slice(0, 6);
  const total = items.length;

  const [page, setPage] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [containerWidth, setContainerWidth] = useState(620);

  const activeIndex = total > 0 ? ((page % total) + total) % total : 0;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const updateWidth = () => {
      if (el.clientWidth > 0) {
        setContainerWidth(el.clientWidth);
      }
    };

    updateWidth();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateWidth);
      ro.observe(el);
      return () => ro.disconnect();
    }

    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  useEffect(() => {
    if (total <= 1) return undefined;
    if (pauseOnHover && isHovered) {
      lastTimeRef.current = null;
      return undefined;
    }

    const step = (timestamp) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp;
      }

      const delta = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;
      elapsedRef.current += delta;

      if (elapsedRef.current >= autoPlayInterval) {
        elapsedRef.current = 0;
        lastTimeRef.current = null;
        setProgress(0);
        setPage((curr) => curr + 1);
        return;
      }

      setProgress(Math.min((elapsedRef.current / autoPlayInterval) * 100, 100));
      animationFrameRef.current = requestAnimationFrame(step);
    };

    animationFrameRef.current = requestAnimationFrame(step);

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      lastTimeRef.current = null;
    };
  }, [page, total, pauseOnHover, isHovered, autoPlayInterval]);

  const handlePrev = useCallback(() => {
    elapsedRef.current = 0;
    lastTimeRef.current = null;
    setProgress(0);
    setPage((curr) => curr - 1);
  }, []);

  const handleNext = useCallback(() => {
    elapsedRef.current = 0;
    lastTimeRef.current = null;
    setProgress(0);
    setPage((curr) => curr + 1);
  }, []);

  const handleSelectTab = (targetIdx) => {
    let diff = targetIdx - activeIndex;
    if (diff > total / 2) diff -= total;
    else if (diff < -total / 2) diff += total;

    elapsedRef.current = 0;
    lastTimeRef.current = null;
    setProgress(0);
    setPage((curr) => curr + diff);
  };

  const handleSelectCard = (offset) => {
    if (offset === 0) return;
    elapsedRef.current = 0;
    lastTimeRef.current = null;
    setProgress(0);
    setPage((curr) => curr + offset);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') handlePrev();
    else if (event.key === 'ArrowRight') handleNext();
  };

  if (total === 0) return null;

  // Responsive layout tiers tính theo chiều rộng thực tế của khung chứa
  const tier =
    containerWidth < 430 ? 'mobile' : containerWidth < 560 ? 'tablet' : 'desktop';

  const layout =
    tier === 'desktop'
      ? {
          activeW: Math.min(410, Math.round(containerWidth * 0.65)),
          activeH: 286,
          gap: 11,
          sideW: 54,
          sideH: 204,
          outerW: 34,
          outerH: 132
        }
      : tier === 'tablet'
      ? {
          activeW: Math.round(containerWidth * 0.72),
          activeH: 276,
          gap: 10,
          sideW: 48,
          sideH: 196,
          outerW: 30,
          outerH: 120
        }
      : {
          activeW: Math.max(230, containerWidth - 76),
          activeH: 356,
          gap: 8,
          sideW: 30,
          sideH: 244,
          outerW: 24,
          outerH: 150
        };

  const getCardStyle = (offset) => {
    const { activeW, activeH, gap, sideW, sideH, outerW, outerH } = layout;

    if (offset === 0) {
      return {
        x: -activeW / 2,
        y: -activeH / 2,
        width: activeW,
        height: activeH,
        opacity: 1,
        zIndex: 20,
        pointerEvents: 'auto'
      };
    }

    if (offset === -1) {
      return {
        x: -activeW / 2 - gap - sideW,
        y: -sideH / 2,
        width: sideW,
        height: sideH,
        opacity: 1,
        zIndex: 30,
        pointerEvents: 'auto'
      };
    }

    if (offset === 1) {
      return {
        x: activeW / 2 + gap,
        y: -sideH / 2,
        width: sideW,
        height: sideH,
        opacity: 1,
        zIndex: 30,
        pointerEvents: 'auto'
      };
    }

    if (tier === 'desktop' && offset === -2) {
      return {
        x: -activeW / 2 - gap - sideW - gap - outerW,
        y: -outerH / 2,
        width: outerW,
        height: outerH,
        opacity: 1,
        zIndex: 25,
        pointerEvents: 'auto'
      };
    }

    if (tier === 'desktop' && offset === 2) {
      return {
        x: activeW / 2 + gap + sideW + gap,
        y: -outerH / 2,
        width: outerW,
        height: outerH,
        opacity: 1,
        zIndex: 25,
        pointerEvents: 'auto'
      };
    }

    const farX =
      offset < 0
        ? -activeW / 2 - gap - sideW - gap - outerW - 80
        : activeW / 2 + gap + sideW + gap + outerW + 80;

    return {
      x: farX,
      y: -outerH / 2,
      width: outerW,
      height: outerH,
      opacity: 0,
      zIndex: 0,
      pointerEvents: 'none'
    };
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Chọn tình huống giao tiếp"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative w-full flex flex-col items-center select-none outline-none py-2 overflow-hidden"
    >
      {/* Khu vực các thẻ morphing + cầu nối metaball SVG */}
      <div
        id="scenario-morph-panel"
        role="tabpanel"
        aria-live="polite"
        className="relative w-full flex items-center justify-center"
        style={{ height: layout.activeH + 16 }}
      >
        {VISIBLE_OFFSETS.map((offset) => {
          const virtualIndex = page + offset;
          const itemIndex = ((virtualIndex % total) + total) % total;
          const item = items[itemIndex];
          const isActive = offset === 0;
          const geom = getCardStyle(offset);
          const imageSrc =
            item.imageUrl ||
            item.image ||
            'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&auto=format&fit=crop&q=80';

          return (
            <div
              key={virtualIndex}
              onClick={() => handleSelectCard(offset)}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: geom.width,
                height: geom.height,
                opacity: geom.opacity,
                zIndex: geom.zIndex,
                pointerEvents: geom.pointerEvents,
                transform: `translate3d(${geom.x}px, ${geom.y}px, 0)`,
                transition: SPRING_TRANSITION,
                willChange: 'transform, width, height, opacity'
              }}
              className={`rounded-[24px] bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-[0_10px_28px_rgba(15,23,42,0.08),0_3px_10px_rgba(15,23,42,0.05)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)] overflow-visible ${
                !isActive ? 'cursor-pointer hover:brightness-[0.98]' : ''
              }`}
            >
              {/* Cầu nối liquid SVG giữa thẻ -1 và thẻ 0 */}
              {offset === -1 && (
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 flex items-center text-white dark:text-gray-800 pointer-events-none z-40"
                  style={{
                    width: layout.gap + 2,
                    height: 36,
                    margin: 'auto 0',
                    left: 'calc(100% - 1px)'
                  }}
                >
                  <svg
                    viewBox="0 0 20 37.3338"
                    preserveAspectRatio="none"
                    className="w-full h-full fill-current overflow-visible block"
                  >
                    <path d="M0 0C0 0 1.2422 13.5759 10 13.5759C18.7578 13.5759 20 0 20 0V37.3338C20 37.3338 18.7578 23.7578 10 23.7578C1.2422 23.7578 0 37.3338 0 37.3338V0Z" />
                  </svg>
                </div>
              )}

              {/* Cầu nối liquid SVG giữa thẻ +1 và thẻ 0 */}
              {offset === 1 && (
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 flex items-center text-white dark:text-gray-800 pointer-events-none z-40"
                  style={{
                    width: layout.gap + 2,
                    height: 36,
                    margin: 'auto 0',
                    right: 'calc(100% - 1px)'
                  }}
                >
                  <svg
                    viewBox="0 0 20 37.3338"
                    preserveAspectRatio="none"
                    className="w-full h-full fill-current overflow-visible block"
                  >
                    <path d="M0 0C0 0 1.2422 13.5759 10 13.5759C18.7578 13.5759 20 0 20 0V37.3338C20 37.3338 18.7578 23.7578 10 23.7578C1.2422 23.7578 0 37.3338 0 37.3338V0Z" />
                  </svg>
                </div>
              )}

              {/* Cầu nối liquid SVG giữa thẻ -2 và thẻ -1 (desktop) */}
              {offset === -2 && tier === 'desktop' && (
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 flex items-center text-white dark:text-gray-800 pointer-events-none z-40"
                  style={{
                    width: layout.gap + 2,
                    height: 24,
                    margin: 'auto 0',
                    left: 'calc(100% - 1px)'
                  }}
                >
                  <svg
                    viewBox="0 0 16 28"
                    preserveAspectRatio="none"
                    className="w-full h-full fill-current overflow-visible block"
                  >
                    <path d="M0 0C0 0 0.993759 10.1818 8 10.1818C15.0062 10.1818 16 0 16 0V28C16 28 15.0062 17.8182 8 17.8182C0.993759 17.8182 0 28 0 28V0Z" />
                  </svg>
                </div>
              )}

              {/* Cầu nối liquid SVG giữa thẻ +2 và thẻ +1 (desktop) */}
              {offset === 2 && tier === 'desktop' && (
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 flex items-center text-white dark:text-gray-800 pointer-events-none z-40"
                  style={{
                    width: layout.gap + 2,
                    height: 24,
                    margin: 'auto 0',
                    right: 'calc(100% - 1px)'
                  }}
                >
                  <svg
                    viewBox="0 0 16 28"
                    preserveAspectRatio="none"
                    className="w-full h-full fill-current overflow-visible block"
                  >
                    <path d="M0 0C0 0 0.993759 10.1818 8 10.1818C15.0062 10.1818 16 0 16 0V28C16 28 15.0062 17.8182 8 17.8182C0.993759 17.8182 0 28 0 28V0Z" />
                  </svg>
                </div>
              )}

              {/* Nội dung bên trong thẻ */}
              <div className="w-full h-full overflow-hidden relative" style={{ borderRadius: 'inherit' }}>
                {/* Ảnh thu gọn khi thẻ nằm ở 2 bên */}
                <div
                  style={{
                    opacity: isActive ? 0 : 1,
                    transition: 'opacity 220ms ease-out'
                  }}
                  className={`absolute inset-0 p-1.5 ${isActive ? 'pointer-events-none' : ''}`}
                >
                  <div className="w-full h-full rounded-[18px] overflow-hidden bg-gray-100 dark:bg-gray-700 relative">
                    <img
                      src={imageSrc}
                      alt={item.title}
                      draggable={false}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/15" />
                  </div>
                </div>

                {/* Nội dung chi tiết khi thẻ đang ở giữa (active) */}
                <div
                  className="absolute"
                  style={{
                    left: '50%',
                    top: '50%',
                    width: layout.activeW,
                    height: layout.activeH,
                    transform: 'translate(-50%, -50%)'
                  }}
                >
                  <div
                    style={{
                      opacity: isActive ? 1 : 0,
                      transform: `translate3d(${isActive ? 0 : offset < 0 ? -180 : 180}px, 0, 0)`,
                      transition: CONTENT_TRANSITION
                    }}
                    className={`w-full h-full flex ${
                      tier === 'mobile' ? 'flex-col' : 'flex-row'
                    } p-4 gap-3.5 ${!isActive ? 'pointer-events-none' : ''}`}
                  >
                    {/* Cột thông tin tình huống */}
                    <div className="flex-1 min-w-0 flex flex-col justify-center text-left gap-2.5">
                      <h4
                        title={item.title}
                        className="text-base sm:text-lg font-black tracking-tight text-gray-900 dark:text-white leading-snug line-clamp-2"
                      >
                        {item.title}
                      </h4>
                      <p className="text-xs sm:text-[13px] text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-6">
                        {item.contextDescriptionVi || item.contextDescription}
                      </p>
                    </div>

                    {/* Ảnh minh họa tình huống */}
                    <div
                      className={`relative shrink-0 overflow-hidden rounded-[18px] bg-gray-100 dark:bg-gray-700 ${
                        tier === 'mobile' ? 'w-full h-36' : 'w-[44%] h-full'
                      }`}
                    >
                      <img
                        src={imageSrc}
                        alt={item.title}
                        draggable={false}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Streaming Progress Tablist ở đáy */}
      <div
        role="tablist"
        aria-label="Danh sách tình huống"
        className="flex items-center gap-1.5 mt-3"
      >
        {items.map((item, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={item._id || item.slug || idx}
              type="button"
              role="tab"
              aria-controls="scenario-morph-panel"
              aria-selected={isSelected}
              aria-label={`Tình huống ${idx + 1}: ${item.title}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => handleSelectTab(idx)}
              className={`h-[8px] rounded-[3px] overflow-hidden border-0 p-0 cursor-pointer transition-[width] duration-300 ease-out outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                isSelected
                  ? 'w-[72px] bg-gray-200 dark:bg-gray-700'
                  : 'w-[8px] bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              {isSelected && (
                <div
                  className="h-full w-full rounded-[3px] bg-emerald-600 dark:bg-emerald-500"
                  style={{
                    transformOrigin: '0% 50%',
                    transform: `scaleX(${progress / 100})`
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
