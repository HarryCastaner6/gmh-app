import { supabase } from '@/integrations/supabase/client';

interface ErrorReportPayload {
  error_message: string;
  error_stack?: string;
  component_stack?: string;
  user_id?: string;
  user_email?: string;
  page_url: string;
  user_agent: string;
  timestamp: string;
  error_type: 'frontend' | 'api' | 'edge_function';
  severity: 'low' | 'medium' | 'high' | 'critical';
  metadata?: Record<string, any>;
}

// Determine severity based on error type and context
function determineSeverity(error: Error, context?: string): 'low' | 'medium' | 'high' | 'critical' {
  const message = error.message.toLowerCase();
  
  // Critical errors
  if (message.includes('authentication') || message.includes('unauthorized')) {
    return 'critical';
  }
  if (message.includes('payment') || message.includes('stripe')) {
    return 'critical';
  }
  if (message.includes('database') || message.includes('supabase')) {
    return 'high';
  }
  
  // High severity
  if (message.includes('network') || message.includes('fetch')) {
    return 'high';
  }
  if (context?.includes('checkout') || context?.includes('payment')) {
    return 'high';
  }
  
  // Medium severity
  if (message.includes('render') || message.includes('component')) {
    return 'medium';
  }
  
  return 'low';
}

// Track reported errors to avoid duplicates
const reportedErrors = new Set<string>();
const ERROR_DEBOUNCE_MS = 60000; // Don't report same error within 1 minute

// Browser extension/content blocker errors to ignore (not real app bugs)
const IGNORED_ERROR_PATTERNS = [
  '__firefox__',           // Brave/Firefox content blocker injection
  '__gCrWeb',              // Chrome iOS injection
  'ResizeObserver loop',   // Benign browser warning
  'Loading chunk',         // Network issues, not code bugs
  'Script error.',         // Cross-origin errors with no useful info
  'webpackHotUpdate',      // Development-only errors
  'window.ethereum',       // Crypto wallet extensions (MetaMask, Brave Wallet, etc.)
  'ethereum',              // Generic crypto wallet injection errors
  'registerSW',            // Service worker registration failures (bots, incognito, etc.)
  'ServiceWorker',         // ServiceWorker registration failures
  'service worker',        // service worker errors (case variation)
];

// User agents to ignore (bots that trigger false-positive errors)
const IGNORED_USER_AGENTS = [
  'Googlebot',
  'GoogleOther',
  'bingbot',
  'Baiduspider',
  'YandexBot',
];

export async function reportError(
  error: Error,
  options?: {
    componentStack?: string;
    context?: string;
    metadata?: Record<string, any>;
    errorType?: 'frontend' | 'api' | 'edge_function';
  }
): Promise<void> {
  try {
    // Filter out browser extension/content blocker false positives
    const errorMessage = error.message || '';
    const errorMessageLower = errorMessage.toLowerCase();
    if (IGNORED_ERROR_PATTERNS.some(pattern => errorMessageLower.includes(pattern.toLowerCase()))) {
      console.log('[ErrorReporter] Ignoring non-critical error:', errorMessage);
      return;
    }

    // Filter out bot/crawler user agents
    const userAgent = navigator.userAgent || '';
    if (IGNORED_USER_AGENTS.some(bot => userAgent.includes(bot))) {
      console.log('[ErrorReporter] Ignoring bot error:', errorMessage);
      return;
    }

    // Filter out service worker registration errors (stack-level check)
    const errorStack = error.stack || '';
    if (errorStack.includes('registerSW') || errorStack.includes('ServiceWorker')) {
      console.log('[ErrorReporter] Ignoring service worker registration error');
      return;
    }

    // Create a unique key for this error
    const errorKey = `${error.message}-${error.stack?.slice(0, 200)}`;
    
    // Check if we've already reported this error recently
    if (reportedErrors.has(errorKey)) {
      console.log('[ErrorReporter] Skipping duplicate error report');
      return;
    }
    
    // Add to reported set and schedule removal
    reportedErrors.add(errorKey);
    setTimeout(() => reportedErrors.delete(errorKey), ERROR_DEBOUNCE_MS);

    // Get current user if available
    const { data: { user } } = await supabase.auth.getUser();

    const payload: ErrorReportPayload = {
      error_message: error.message,
      error_stack: error.stack,
      component_stack: options?.componentStack,
      user_id: user?.id,
      user_email: user?.email,
      page_url: window.location.href,
      user_agent: navigator.userAgent,
      timestamp: new Date().toISOString(),
      error_type: options?.errorType || 'frontend',
      severity: determineSeverity(error, options?.context),
      metadata: {
        ...options?.metadata,
        context: options?.context,
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight
        },
        language: navigator.language,
        platform: navigator.platform
      }
    };

    console.log('[ErrorReporter] Reporting error:', payload.error_message);

    // Send to edge function
    const { error: reportError } = await supabase.functions.invoke('report-error', {
      body: payload
    });

    if (reportError) {
      console.error('[ErrorReporter] Failed to report error:', reportError);
    }
  } catch (e) {
    // Don't throw from error reporter - just log
    console.error('[ErrorReporter] Error in error reporter:', e);
  }
}

// Global error handler for uncaught errors
export function setupGlobalErrorHandlers(): void {
  // Handle uncaught errors
  window.addEventListener('error', (event) => {
    reportError(event.error || new Error(event.message), {
      context: 'global_error_handler',
      metadata: {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
      }
    });
  });

  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    let error: Error;
    if (event.reason instanceof Error) {
      error = event.reason;
    } else if (typeof event.reason === 'string') {
      error = new Error(event.reason);
    } else {
      // Properly serialize object rejections instead of "[object Object]"
      try {
        error = new Error(JSON.stringify(event.reason));
      } catch {
        error = new Error('Unhandled promise rejection (non-serializable)');
      }
    }
    
    reportError(error, {
      context: 'unhandled_promise_rejection',
      metadata: {
        type: typeof event.reason,
        raw: typeof event.reason === 'object' ? event.reason : undefined
      }
    });
  });

  console.log('[ErrorReporter] Global error handlers installed');
}

// Report API errors
export async function reportApiError(
  endpoint: string,
  error: Error | string,
  requestData?: any
): Promise<void> {
  const errorObj = error instanceof Error ? error : new Error(String(error));
  
  await reportError(errorObj, {
    errorType: 'api',
    context: `API call to ${endpoint}`,
    metadata: {
      endpoint,
      requestData: requestData ? JSON.stringify(requestData).slice(0, 500) : undefined
    }
  });
}
