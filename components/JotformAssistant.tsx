'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageSquare, X } from 'lucide-react';

const JOTFORM_AGENT_ID = '01a259bb93b87000884d764f90d2cb37b42b';
const JOTFORM_IFRAME_ID = `JotFormIFrame-${JOTFORM_AGENT_ID}`;
const JOTFORM_IFRAME_TITLE = 'Kendrick: Website Assistant';
const JOTFORM_IFRAME_SRC = `https://agent.jotform.com/${JOTFORM_AGENT_ID}?embedMode=iframe&autofocus=0&background=1&shadow=1`;
const JOTFORM_HANDLER_SCRIPT_SRC = 'https://cdn.jotfor.ms/s/umd/latest/for-form-embed-handler.js';
const JOTFORM_ORIGIN = 'https://www.jotform.com';

declare global {
  interface Window {
    jotformEmbedHandler?: (selector: string, origin: string) => void;
  }
}

let handlerScriptPromise: Promise<void> | null = null;
const initializedIframeElements = new WeakSet<HTMLIFrameElement>();

function loadJotformHandlerScriptOnce(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.resolve();
  }

  if (typeof window.jotformEmbedHandler === 'function') {
    return Promise.resolve();
  }

  if (handlerScriptPromise) {
    return handlerScriptPromise;
  }

  handlerScriptPromise = new Promise<void>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${JOTFORM_HANDLER_SCRIPT_SRC}"]`
    );

    if (existingScript) {
      if (typeof window.jotformEmbedHandler === 'function') {
        resolve();
        return;
      }

      const handleExistingLoad = () => {
        existingScript.removeEventListener('load', handleExistingLoad);
        existingScript.removeEventListener('error', handleExistingError);
        resolve();
      };
      const handleExistingError = () => {
        existingScript.removeEventListener('load', handleExistingLoad);
        existingScript.removeEventListener('error', handleExistingError);
        handlerScriptPromise = null;
        reject(new Error('Failed to load Jotform embed handler script'));
      };

      existingScript.addEventListener('load', handleExistingLoad);
      existingScript.addEventListener('error', handleExistingError);
      return;
    }

    const script = document.createElement('script');
    script.src = JOTFORM_HANDLER_SCRIPT_SRC;
    script.async = true;

    const handleLoad = () => {
      script.removeEventListener('load', handleLoad);
      script.removeEventListener('error', handleError);
      resolve();
    };
    const handleError = () => {
      script.removeEventListener('load', handleLoad);
      script.removeEventListener('error', handleError);
      handlerScriptPromise = null;
      reject(new Error('Failed to load Jotform embed handler script'));
    };

    script.addEventListener('load', handleLoad);
    script.addEventListener('error', handleError);
    document.body.appendChild(script);
  });

  return handlerScriptPromise;
}

export default function JotformAssistant() {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [shouldRenderIframe, setShouldRenderIframe] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const iframeAttrs = { allowtransparency: 'true' } as Record<string, string>;

  // Initialize mount behavior safely after hydration:
  // Desktop & tablet (>= 768px): mount iframe and auto-open.
  // Mobile (< 768px): keep closed with only the floating trigger button until tapped.
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const isDesktopOrTablet = window.matchMedia('(min-width: 768px)').matches;
      setMounted(true);
      if (isDesktopOrTablet) {
        setShouldRenderIframe(true);
        setIsOpen(true);
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Load Jotform handler script and initialize embed handler strictly once after iframe mounts
  useEffect(() => {
    if (!shouldRenderIframe) {
      return;
    }

    const iframeEl = iframeRef.current;
    if (!iframeEl || initializedIframeElements.has(iframeEl)) {
      return;
    }

    let cancelled = false;

    void loadJotformHandlerScriptOnce()
      .then(() => {
        if (cancelled) {
          return;
        }
        const currentIframe = iframeRef.current;
        if (
          currentIframe &&
          document.getElementById(JOTFORM_IFRAME_ID) &&
          !initializedIframeElements.has(currentIframe) &&
          typeof window.jotformEmbedHandler === 'function'
        ) {
          initializedIframeElements.add(currentIframe);
          window.jotformEmbedHandler(`iframe[id='${JOTFORM_IFRAME_ID}']`, JOTFORM_ORIGIN);
        }
      })
      .catch(() => {
        // Handler script failure should not disrupt the host page
      });

    return () => {
      cancelled = true;
    };
  }, [shouldRenderIframe]);

  const handleOpen = useCallback(() => {
    setShouldRenderIframe(true);
    setIsOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }, []);

  // Support Escape key to close the floating panel
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleClose]);

  if (!mounted) {
    return null;
  }

  return (
    <div className="jf-assistant-root">
      <style>{`
        .jf-assistant-root {
          --jf-espresso: var(--espresso, #1F130E);
          --jf-gold: var(--gold, #D4A24C);
          --jf-gold-hover: #E0B66B;
          --jf-cream: var(--cream, #F7F1E8);
          --jf-font: var(--font-sans, system-ui, -apple-system, sans-serif);
        }

        .jf-assistant-panel {
          position: fixed;
          right: 22px;
          top: 20px;
          width: 420px;
          max-width: calc(100vw - 44px);
          height: min(688px, calc(100vh - 32px));
          max-height: calc(100vh - 32px);
          z-index: 70;
          border-radius: 14px;
          background-color: var(--jf-cream);
          border: 1px solid rgba(212, 162, 76, 0.45);
          box-shadow: 0 22px 54px -12px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(31, 19, 14, 0.12);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transition: opacity 200ms ease, transform 200ms ease, visibility 200ms ease;
        }

        .jf-assistant-panel.jf-panel-open {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
          transform: translateY(0);
        }

        .jf-assistant-panel.jf-panel-closed {
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transform: translateY(10px);
        }

        .jf-close-btn {
          position: absolute;
          top: 10px;
          right: 10px;
          z-index: 10;
          width: 36px;
          height: 36px;
          border-radius: 9999px;
          border: 1px solid rgba(212, 162, 76, 0.45);
          background-color: var(--jf-espresso);
          color: var(--jf-cream);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
          transition: background-color 150ms ease, color 150ms ease, transform 150ms ease;
        }

        .jf-close-btn:hover {
          background-color: var(--jf-gold);
          color: var(--jf-espresso);
        }

        .jf-close-btn:focus-visible {
          outline: 2px solid var(--jf-gold);
          outline-offset: 2px;
        }

        .jf-frame-scroll {
          width: 100%;
          height: 100%;
          overflow-y: auto;
          overscroll-behavior: contain;
          background-color: var(--jf-cream);
        }

        .jf-trigger-btn {
          position: fixed;
          right: 22px;
          bottom: calc(20px + env(safe-area-inset-bottom, 0px));
          z-index: 70;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          min-height: 48px;
          padding: 12px 20px;
          border-radius: 9999px;
          background-color: var(--jf-gold);
          color: var(--jf-espresso);
          border: 2px solid rgba(31, 19, 14, 0.2);
          font-family: var(--jf-font);
          font-size: 15px;
          font-weight: 700;
          line-height: 1;
          letter-spacing: 0.01em;
          cursor: pointer;
          box-shadow: 0 12px 30px -6px rgba(0, 0, 0, 0.45);
          transition: background-color 150ms ease, transform 150ms ease, box-shadow 150ms ease;
          white-space: nowrap;
        }

        .jf-trigger-btn:hover {
          background-color: var(--jf-gold-hover);
          transform: translateY(-2px);
          box-shadow: 0 16px 34px -6px rgba(0, 0, 0, 0.5);
        }

        .jf-trigger-btn:active {
          transform: translateY(0);
        }

        .jf-trigger-btn:focus-visible {
          outline: 2px solid var(--jf-gold);
          outline-offset: 3px;
        }

        @media (max-width: 767px) {
          .jf-assistant-panel {
            left: 12px;
            right: 12px;
            top: auto;
            bottom: calc(12px + env(safe-area-inset-bottom, 0px));
            width: calc(100% - 24px);
            max-width: calc(100% - 24px);
            height: min(688px, 84vh);
            max-height: 84vh;
            margin-inline: auto;
            border-radius: 16px;
          }

          .jf-close-btn {
            width: 40px;
            height: 40px;
            top: 10px;
            right: 10px;
          }

          .jf-trigger-btn {
            right: 16px;
            bottom: calc(16px + env(safe-area-inset-bottom, 0px));
            padding: 12px 18px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .jf-assistant-panel,
          .jf-close-btn,
          .jf-trigger-btn {
            transition: none !important;
          }
        }
      `}</style>

      {shouldRenderIframe && (
        <div
          className={`jf-assistant-panel ${isOpen ? 'jf-panel-open' : 'jf-panel-closed'}`}
          role="dialog"
          aria-label={JOTFORM_IFRAME_TITLE}
          aria-modal="false"
          aria-hidden={!isOpen}
        >
          <button
            type="button"
            className="jf-close-btn"
            onClick={handleClose}
            tabIndex={isOpen ? 0 : -1}
            aria-label="Close Kendrick: Website Assistant"
          >
            <X size={18} strokeWidth={2.25} aria-hidden="true" />
          </button>

          <div className="jf-frame-scroll">
            <iframe
              ref={iframeRef}
              id={JOTFORM_IFRAME_ID}
              title={JOTFORM_IFRAME_TITLE}
              {...iframeAttrs}
              allow="geolocation; microphone; camera; fullscreen"
              src={JOTFORM_IFRAME_SRC}
              frameBorder={0}
              scrolling="no"
              tabIndex={isOpen ? 0 : -1}
              style={{
                maxWidth: '100%',
                height: '688px',
                border: 'none',
                width: '100%',
              }}
            />
          </div>
        </div>
      )}

      {!isOpen && (
        <button
          ref={triggerRef}
          type="button"
          className="jf-trigger-btn"
          onClick={handleOpen}
          aria-label="Chat with us — Open AI website assistant"
          aria-expanded={isOpen}
        >
          <MessageSquare size={18} strokeWidth={2.25} aria-hidden="true" />
          <span>Chat with us</span>
        </button>
      )}
    </div>
  );
}
