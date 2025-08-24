export interface ApiConfig {
  baseURL: string;
  defaultHeaders?: Record<string, string>;
  timeout?: number;
}

export interface RequestConfig {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  data?: any;
  params?: Record<string, any>;
  credentials?: RequestCredentials;
  signal?: AbortSignal;
}

export interface ResponseConfig {
  data: any;
  status: number;
  statusText: string;
  headers: Record<string, string>;
  config: RequestConfig;
}

export interface HttpErrorData {
  message?: string;
  code?: string;
  details?: any;
}

export class HttpError extends Error {
  public status: number;
  public statusText: string;
  public data?: HttpErrorData;

  constructor(
    message: string,
    status: number,
    statusText: string,
    data?: HttpErrorData
  ) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.statusText = statusText;
    this.data = data;
  }

  isNetworkError(): boolean {
    return this.status === 0 || this.message.includes('Failed to fetch');
  }

  isAuthError(): boolean {
    return this.status === 401 || this.status === 403;
  }

  isServerError(): boolean {
    return this.status >= 500;
  }

  isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }
}

// Interceptor types
export type RequestInterceptor = (config: RequestConfig) => Promise<RequestConfig> | RequestConfig;
export type ResponseInterceptor = (response: ResponseConfig) => Promise<ResponseConfig> | ResponseConfig;
export type ErrorInterceptor = (error: any, config: RequestConfig) => Promise<any> | any;

// API Response types
export interface ApiResponse<T = any> {
  data: T;
  success: boolean;
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T = any> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Request/Response transformers
export type RequestTransformer = (data: any) => any;
export type ResponseTransformer = (data: any) => any;
