/**
 * Centralized error handling service
 * Provides consistent error management across the application
 */

export interface ErrorConfig {
  type?: 'error' | 'network' | 'validation' | 'server';
  duration?: number;
  retryable?: boolean;
  onRetry?: () => void;
  silent?: boolean; // Don't show toast for certain errors
}

export interface ErrorContext {
  component?: string;
  action?: string;
  userId?: string;
  timestamp: number;
}

class ErrorService {
  private errorQueue: Array<{
    message: string;
    config: ErrorConfig;
    context: ErrorContext;
  }> = [];
  private isProcessing = false;
  private maxRetries = 3;
  private retryDelays = [1000, 2000, 5000]; // Progressive backoff
  private recentErrors = new Map<string, number>(); // Track recent errors to prevent duplicates
  private deduplicationWindow = 5000; // 5 seconds window for deduplication

  /**
   * Handle errors with intelligent categorization and user-friendly messages
   */
  handleError(error: unknown, config: ErrorConfig = {}, context: Partial<ErrorContext> = {}) {
    const errorMessage = this.formatErrorMessage(error);
    const errorType = this.categorizeError(error, config.type);
    const fullContext: ErrorContext = {
      component: context.component || 'Unknown',
      action: context.action || 'Unknown',
      userId: context.userId,
      timestamp: Date.now()
    };

    // Log error for debugging
    this.logError(error, errorMessage, fullContext);

    // Don't show toast for silent errors
    if (config.silent) {
      return;
    }

    // Create a unique key for deduplication (component + action + message)
    const errorKey = `${fullContext.component}/${fullContext.action}/${errorMessage}`;
    const now = Date.now();
    
    // Check if this error was recently shown
    const lastShown = this.recentErrors.get(errorKey);
    if (lastShown && (now - lastShown) < this.deduplicationWindow) {
      console.log('🔍 DUPLICATE ERROR SKIPPED:', errorKey);
      return; // Skip duplicate error
    }
    
    // Update the recent errors map
    this.recentErrors.set(errorKey, now);
    
    // Clean up old entries from recentErrors map
    this.cleanupRecentErrors();
    
    // Add debug information to identify toast source
    const debugMessage = `[DEBUG: ${fullContext.component}/${fullContext.action}] ${errorMessage}`;
    console.log('🔍 TOAST SOURCE:', debugMessage);

    // Add to queue for processing
    this.errorQueue.push({
      message: debugMessage,
      config: { ...config, type: errorType },
      context: fullContext
    });

    // Process queue if not already processing
    if (!this.isProcessing) {
      this.processErrorQueue();
    }
  }

  /**
   * Format error messages to be user-friendly
   */
  private formatErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      const message = error.message;
      
      // Handle common error patterns
      if (message.includes('Failed to fetch') || message.includes('NetworkError')) {
        return 'Connection failed. Please check your internet connection and try again.';
      }
      
      if (message.includes('401') || message.includes('Unauthorized')) {
        return 'Your session has expired. Please sign in again.';
      }
      
      if (message.includes('403') || message.includes('Forbidden')) {
        return 'You don\'t have permission to perform this action.';
      }
      
      if (message.includes('404') || message.includes('Not Found')) {
        return 'The requested resource was not found.';
      }
      
      if (message.includes('500') || message.includes('Internal Server Error')) {
        return 'Something went wrong on our end. Please try again later.';
      }
      
      if (message.includes('timeout')) {
        return 'The request took too long. Please try again.';
      }
      
      // Return original message if no pattern matches
      return message;
    }
    
    if (typeof error === 'string') {
      return error;
    }
    
    return 'An unexpected error occurred. Please try again.';
  }

  /**
   * Categorize errors for appropriate handling
   */
  private categorizeError(error: unknown, overrideType?: 'error' | 'network' | 'validation' | 'server'): 'error' | 'network' | 'validation' | 'server' {
    if (overrideType) return overrideType;

    if (error instanceof Error) {
      const message = error.message.toLowerCase();
      
      if (message.includes('network') || message.includes('fetch') || message.includes('connection')) {
        return 'network';
      }
      
      if (message.includes('validation') || message.includes('invalid') || message.includes('required')) {
        return 'validation';
      }
      
      if (message.includes('server') || message.includes('500') || message.includes('503')) {
        return 'server';
      }
    }
    
    return 'error';
  }

  /**
   * Log errors for debugging and analytics
   */
  private logError(error: unknown, userMessage: string, context: ErrorContext) {
    const errorLog = {
      error: error instanceof Error ? {
        name: error.name,
        message: error.message,
        stack: error.stack
      } : error,
      userMessage,
      context,
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestamp: new Date().toISOString()
    };

    // Log to console in development
    if (import.meta.env.DEV) {
      console.group(`🚨 Error in ${context.component} during ${context.action}`);
      console.error('Error details:', errorLog);
      console.groupEnd();
    }

    // In production, you might want to send to error tracking service
    // this.sendToErrorTracking(errorLog);
  }

  /**
   * Process error queue with rate limiting
   */
  private async processErrorQueue() {
    if (this.isProcessing || this.errorQueue.length === 0) return;

    this.isProcessing = true;

    while (this.errorQueue.length > 0) {
      const errorItem = this.errorQueue.shift();
      if (!errorItem) continue;

      // Emit error event for toast component
      this.emitErrorEvent(errorItem);

      // Rate limiting between errors
      if (this.errorQueue.length > 0) {
        await this.delay(1000);
      }
    }

    this.isProcessing = false;
  }

  /**
   * Emit error event for toast component
   */
  private emitErrorEvent(errorItem: {
    message: string;
    config: ErrorConfig;
    context: ErrorContext;
  }) {
    const event = new CustomEvent('app-error', {
      detail: errorItem
    });
    window.dispatchEvent(event);
  }

  /**
   * Utility for delays
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Handle network status changes
   */
  handleNetworkChange(isOnline: boolean) {
    if (!isOnline) {
      this.handleError(
        new Error('Network connection lost'),
        { type: 'network', duration: 0 }, // Persistent until network returns
        { component: 'NetworkMonitor', action: 'connection-lost' }
      );
    }
  }

  /**
   * Retry failed operations with exponential backoff
   */
  async retryOperation<T>(
    operation: () => Promise<T>,
    maxRetries: number = this.maxRetries,
    context: Partial<ErrorContext> = {}
  ): Promise<T> {
    let lastError: unknown;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        
        if (attempt === maxRetries) {
          // Final attempt failed
          this.handleError(error, {
            type: 'server',
            retryable: false
          }, {
            ...context,
            action: `${context.action || 'operation'}-retry-failed`
          });
          throw error;
        }

        // Wait before retrying
        const delay = this.retryDelays[Math.min(attempt, this.retryDelays.length - 1)];
        await this.delay(delay);

        // Log retry attempt
        if (import.meta.env.DEV) {
          console.log(`Retrying operation (attempt ${attempt + 1}/${maxRetries + 1})`);
        }
      }
    }

    throw lastError;
  }

  /**
   * Validate form inputs and return user-friendly errors
   */
  validateForm(fields: Record<string, any>, rules: Record<string, string[]>): string[] {
    const errors: string[] = [];

    Object.entries(rules).forEach(([field, validations]) => {
      const value = fields[field];
      
      validations.forEach(validation => {
        if (validation === 'required' && (!value || value.trim() === '')) {
          errors.push(`${field.charAt(0).toUpperCase() + field.slice(1)} is required`);
        }
        
        if (validation === 'email' && value && !this.isValidEmail(value)) {
          errors.push('Please enter a valid email address');
        }
        
        if (validation.startsWith('min:') && value) {
          const minLength = parseInt(validation.split(':')[1]);
          if (value.length < minLength) {
            errors.push(`${field.charAt(0).toUpperCase() + field.slice(1)} must be at least ${minLength} characters`);
          }
        }
      });
    });

    return errors;
  }

  /**
   * Email validation utility
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Clear error queue
   */
  clearQueue() {
    this.errorQueue = [];
    this.isProcessing = false;
  }

  /**
   * Clean up old entries from recentErrors map
   */
  private cleanupRecentErrors() {
    const now = Date.now();
    for (const [key, timestamp] of this.recentErrors.entries()) {
      if (now - timestamp > this.deduplicationWindow) {
        this.recentErrors.delete(key);
      }
    }
  }
}

// Export singleton instance
export const errorService = new ErrorService();

// Export convenience functions
export const handleError = (error: unknown, config?: ErrorConfig, context?: Partial<ErrorContext>) => {
  errorService.handleError(error, config, context);
};

export const retryOperation = <T>(
  operation: () => Promise<T>,
  maxRetries?: number,
  context?: Partial<ErrorContext>
) => {
  return errorService.retryOperation(operation, maxRetries, context);
};

export const validateForm = (fields: Record<string, any>, rules: Record<string, string[]>) => {
  return errorService.validateForm(fields, rules);
};
