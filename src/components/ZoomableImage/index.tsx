import React, {
  type ImgHTMLAttributes,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {createPortal} from 'react-dom';
import clsx from 'clsx';
import styles from './styles.module.css';

export interface ZoomableImageProps
  extends ImgHTMLAttributes<HTMLImageElement> {
  wrapperClassName?: string;
}

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;
const CLICK_ZOOM = 1.75;

function clampZoom(value: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(value * 100) / 100));
}

export default function ZoomableImage({
  src,
  alt,
  className,
  wrapperClassName,
  style,
  decoding = 'async',
  loading = 'lazy',
  onLoad,
  ...rest
}: ZoomableImageProps): ReactNode {
  const [isOpen, setIsOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [aspectRatio, setAspectRatio] = useState<number>(16 / 9);
  const [viewport, setViewport] = useState<{w: number; h: number}>({
    w: 1280,
    h: 800,
  });
  const [isDragging, setIsDragging] = useState(false);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const thumbRef = useRef<HTMLImageElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
  }>({
    active: false,
    moved: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    scrollTop: 0,
  });

  const measureAspectRatio = useCallback(
    (img: HTMLImageElement | null, allowRectFallback = true) => {
      if (!img) {
        return;
      }
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        setAspectRatio(img.naturalWidth / img.naturalHeight);
        return;
      }
      if (allowRectFallback) {
        const rect = img.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setAspectRatio(rect.width / rect.height);
        }
      }
    },
    [],
  );

  const open = useCallback(() => {
    measureAspectRatio(thumbRef.current);
    if (typeof window !== 'undefined') {
      setViewport({w: window.innerWidth, h: window.innerHeight});
    }
    setZoom(1);
    setIsOpen(true);
  }, [measureAspectRatio]);

  const close = useCallback(() => {
    setIsOpen(false);
    setIsDragging(false);
    dragStateRef.current.active = false;
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }, []);

  const zoomIn = useCallback(() => {
    setZoom((z) => clampZoom(z + ZOOM_STEP));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((z) => clampZoom(z - ZOOM_STEP));
  }, []);

  const resetZoom = useCallback(() => {
    setZoom(1);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        zoomIn();
      } else if (event.key === '-') {
        event.preventDefault();
        zoomOut();
      } else if (event.key === '0') {
        event.preventDefault();
        resetZoom();
      }
    };

    const handleResize = () => {
      setViewport({w: window.innerWidth, h: window.innerHeight});
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen, close, zoomIn, zoomOut, resetZoom]);

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLImageElement>) => {
      if (zoom <= 1 || event.button !== 0 || !stageRef.current) {
        return;
      }
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      dragStateRef.current = {
        active: true,
        moved: false,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        scrollLeft: stageRef.current.scrollLeft,
        scrollTop: stageRef.current.scrollTop,
      };
      setIsDragging(true);
    },
    [zoom],
  );

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLImageElement>) => {
      const drag = dragStateRef.current;
      if (!drag.active || !stageRef.current) {
        return;
      }
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) >= 6) {
        drag.moved = true;
      }
      stageRef.current.scrollLeft = drag.scrollLeft - dx;
      stageRef.current.scrollTop = drag.scrollTop - dy;
    },
    [],
  );

  const handlePointerEnd = useCallback(
    (event: PointerEvent<HTMLImageElement>) => {
      const drag = dragStateRef.current;
      if (!drag.active) {
        return;
      }
      if (event.currentTarget.hasPointerCapture(drag.pointerId)) {
        event.currentTarget.releasePointerCapture(drag.pointerId);
      }
      drag.active = false;
      setIsDragging(false);
    },
    [],
  );

  const handleImageClick = useCallback((event: MouseEvent<HTMLImageElement>) => {
    event.stopPropagation();
    if (dragStateRef.current.moved) {
      dragStateRef.current.moved = false;
      return;
    }
    setZoom((z) => (z === 1 ? CLICK_ZOOM : 1));
  }, []);

  const handleStageClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (event.target === stageRef.current) {
        close();
      }
    },
    [close],
  );

  const handleOpenDataUri = useCallback(() => {
    if (!src || !src.startsWith('data:')) {
      return;
    }
    const match = /^data:([^;,]+)?(;base64)?,(.*)$/.exec(src);
    if (!match) {
      return;
    }
    const mime = match[1] || 'application/octet-stream';
    const isBase64 = Boolean(match[2]);
    const payload = match[3] || '';
    const blob = isBase64
      ? new Blob(
          [Uint8Array.from(window.atob(payload), (c) => c.charCodeAt(0))],
          {type: mime},
        )
      : new Blob([decodeURIComponent(payload)], {type: mime});
    const blobUrl = URL.createObjectURL(blob);
    window.open(blobUrl, '_blank', 'noopener,noreferrer');
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
  }, [src]);

  if (!src) {
    return (
      // eslint-disable-next-line jsx-a11y/alt-text
      <img
        decoding={decoding}
        loading={loading}
        className={className}
        style={style}
        alt={alt}
        {...rest}
      />
    );
  }

  const paddingX = viewport.w <= 640 ? 20 : 48;
  const paddingY = viewport.w <= 640 ? 84 : 124;
  const stageW = Math.max(240, viewport.w - paddingX);
  const stageH = Math.max(180, viewport.h - paddingY);
  const ar = aspectRatio > 0 ? aspectRatio : 16 / 9;
  const fitW = Math.min(stageW, stageH * ar);
  const displayW = Math.round(fitW * zoom);

  const label = alt?.trim() || 'diagram';

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={clsx(
          'znn-img-zoom-trigger',
          styles.trigger,
          wrapperClassName,
        )}
        onClick={open}
        aria-label={`Expand image: ${label}`}
        title="Click to expand">
        <img
          ref={thumbRef}
          src={src}
          alt={alt}
          decoding={decoding}
          loading={loading}
          className={clsx(styles.thumb, className)}
          style={style}
          onLoad={(e) => {
            measureAspectRatio(e.currentTarget);
            onLoad?.(e);
          }}
          {...rest}
        />
        <span className={styles.hint} aria-hidden="true">
          <svg
            width="12"
            height="12"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round">
            <polyline points="10 2 14 2 14 6" />
            <polyline points="6 14 2 14 2 10" />
            <line x1="14" y1="2" x2="9.5" y2="6.5" />
            <line x1="2" y1="14" x2="6.5" y2="9.5" />
          </svg>
          <span>Expand</span>
        </span>
      </button>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className={styles.overlay}
            role="dialog"
            aria-modal="true"
            aria-label={`Expanded view: ${label}`}>
            <div className={styles.toolbar}>
              <span className={styles.title} title={alt}>
                {alt || 'Expanded Image'}
              </span>
              <div className={styles.controls}>
                <button
                  type="button"
                  className={styles.btn}
                  onClick={zoomOut}
                  disabled={zoom <= MIN_ZOOM}
                  aria-label="Zoom out"
                  title="Zoom out (-)">
                  −
                </button>
                <button
                  type="button"
                  className={clsx(styles.btn, styles.zoomLabel)}
                  onClick={resetZoom}
                  aria-label="Reset zoom to fit screen"
                  title="Reset to fit (0)">
                  {zoom === 1 ? 'Fit' : `${Math.round(zoom * 100)}%`}
                </button>
                <button
                  type="button"
                  className={styles.btn}
                  onClick={zoomIn}
                  disabled={zoom >= MAX_ZOOM}
                  aria-label="Zoom in"
                  title="Zoom in (+)">
                  +
                </button>
                {src.startsWith('data:') ? (
                  <button
                    type="button"
                    className={styles.btn}
                    onClick={handleOpenDataUri}
                    title="Open raw image in new tab">
                    Open ↗
                  </button>
                ) : (
                  <a
                    className={styles.btn}
                    href={src}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open raw image in new tab">
                    Open ↗
                  </a>
                )}
                <button
                  ref={closeBtnRef}
                  type="button"
                  className={clsx(styles.btn, styles.btnClose)}
                  onClick={close}
                  aria-label="Close expanded image"
                  title="Close (Esc)">
                  ✕
                </button>
              </div>
            </div>

            <div
              ref={stageRef}
              className={styles.stage}
              onClick={handleStageClick}>
              <img
                src={src}
                alt={alt}
                className={clsx(
                  styles.expandedImg,
                  zoom <= 1
                    ? styles.cursorZoomIn
                    : isDragging
                      ? styles.cursorGrabbing
                      : styles.cursorGrab,
                )}
                style={{width: `${displayW}px`, height: 'auto'}}
                onLoad={(e) => measureAspectRatio(e.currentTarget, false)}
                onClick={handleImageClick}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                onPointerCancel={handlePointerEnd}
                draggable={false}
              />
            </div>

            <div className={styles.footerHint} aria-hidden="true">
              <span>Click image to toggle zoom</span>
              <span>·</span>
              <span>Drag to pan when zoomed</span>
              <span>·</span>
              <span>
                <kbd>+</kbd> / <kbd>-</kbd> zoom · <kbd>0</kbd> fit ·{' '}
                <kbd>Esc</kbd> close
              </span>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
