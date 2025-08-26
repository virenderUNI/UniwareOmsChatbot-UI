import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { handleError, validateForm } from '../services/errorService';
import { authService } from '../core/api/services/AuthService';

interface LoginResponse {
  userId?: string;
  sessionId?: string;
  detail?: string;
  message?: string;
}

const LoginPage: React.FC = () => {
  const [tenantCode, setTenantCode] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isPWA, setIsPWA] = useState<boolean>(false);
  const { login } = useAuth();



  // Detect PWA mode
  useEffect(() => {
    const checkPWAMode = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const isIOSStandalone = (window.navigator as any).standalone === true;
      setIsPWA(isStandalone || isIOSStandalone);
    };
    
    checkPWAMode();
    
    // Listen for display mode changes
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    mediaQuery.addListener(checkPWAMode);
    
    return () => mediaQuery.removeListener(checkPWAMode);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form inputs
    const validationErrors = validateForm(
      { tenantCode, username, password },
      {
        tenantCode: ['required'],
        username: ['required'],
        password: ['required']
      }
    );

    if (validationErrors.length > 0) {
      // Show single toast with all validation errors
      const errorMessage = validationErrors.length === 1 
        ? validationErrors[0] 
        : `Please fill in the following fields: ${validationErrors.join(', ')}`;
      
      handleError(new Error(errorMessage), { type: 'validation' }, {
        component: 'Login',
        action: 'form-validation'
      });
      return;
    }

    setIsLoading(true);

    try {
      // Use the new auth service for login
      const response = await authService.login({
        userId: username,
        tenantCode,
        sessionId: '', // Will be provided by the server
        password // Note: This should be handled securely
      });

      // If login is successful, set the credentials in the auth store
      if (response && response.userId && response.sessionId) {
        // Handle the uniware_access_token from the response (it might be empty string)
        const uniwareToken = response.uniware_access_token || response.uniwareAccessToken;
        await login(response.userId, tenantCode, response.sessionId, uniwareToken || undefined);
      } else {
        throw new Error('Login response missing required fields (userId or sessionId)');
      }
      
    } catch (err: unknown) {
      handleError(err, { 
        type: 'error',
        retryable: true,
        onRetry: () => handleLogin(e)
      }, {
        component: 'Login',
        action: 'authentication'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`h-full w-full overflow-hidden relative border-0 sm:border sm:border-white/30 shadow-2xl sm:rounded-2xl ${
      isPWA ? 'pt-safe-area-top bg-white' : 'bg-gradient-to-br from-slate-50/80 via-white/90 to-blue-50/80 backdrop-blur-sm safe-area-inset-top'
    }`} style={{ 
      minHeight: '100dvh',
      height: '100dvh'
    }}>
      
      {/* Main Content Grid */}
      <div className="relative h-full grid lg:grid-cols-2 min-h-screen lg:min-h-full overflow-y-auto bg-gradient-to-br from-slate-50/20 via-white/95 to-blue-50/10 backdrop-blur-sm" style={{ 
        minHeight: '100dvh',
        height: '100dvh'
      }}>
                  {/* Left Side - Branding & Visual */}
        <div className="hidden lg:flex flex-col justify-center items-center p-12 relative">
          <div className="text-center max-w-md">
            <div className="mb-12 text-center">
              <div className="mb-8 relative inline-block">
                <div className="absolute inset-0 bg-white/90 backdrop-blur-xl rounded-3xl border border-white/40 shadow-2xl -inset-3"></div>
                <div className="relative p-3">
                  <img 
                    src="/uniware.svg" 
                    alt="Uniware Logo" 
                    className="h-48 w-48 object-contain mx-auto drop-shadow-2xl" 
                    loading="eager"
                    onError={(e) => {
                      console.error('Failed to load Uniware logo:', e);
                      // Fallback to text if image fails to load
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  {/* Fallback text if image fails to load */}
                  <div className="h-48 w-48 mx-auto flex items-center justify-center text-[#00547a] font-bold text-2xl bg-white/90 rounded-3xl border border-white/40 shadow-2xl" style={{ display: 'none' }}>
                    UNIWARE
                  </div>
                </div>
                <h1 className="text-[#00547a] font-medium text-lg tracking-wider mt-4">AI Assistant</h1>
              </div>
            </div>
            <p className="text-slate-600 text-lg leading-relaxed mb-8">
              Next-generation order management platform designed for modern businesses
            </p>
            <div className="grid grid-cols-1 gap-4 text-sm">
              <div className="bg-white/90 backdrop-blur-xl rounded-xl p-4 border border-white/50 shadow-xl hover:shadow-2xl hover:bg-white/95 transition-all duration-300">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-gradient-to-r from-[#00547a] to-[#0066cc] rounded-full"></div>
                  <span className="text-slate-700 font-medium">AI-Powered Insights</span>
                </div>
              </div>
              <div className="bg-white/90 backdrop-blur-xl rounded-xl p-4 border border-white/50 shadow-xl hover:shadow-2xl hover:bg-white/95 transition-all duration-300">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-gradient-to-r from-[#0066cc] to-[#0056b3] rounded-full"></div>
                  <span className="text-slate-700 font-medium">Real-time Analytics</span>
                </div>
              </div>
              <div className="bg-white/90 backdrop-blur-xl rounded-xl p-4 border border-white/50 shadow-xl hover:shadow-2xl hover:bg-white/95 transition-all duration-300">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-gradient-to-r from-[#00547a] to-[#0056b3] rounded-full"></div>
                  <span className="text-slate-700 font-medium">Enterprise Security</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className={`flex flex-col justify-center items-center p-4 sm:p-6 lg:p-12 min-h-screen lg:min-h-full relative ${
          isPWA ? '' : 'safe-area-inset'
        }`} style={{ 
          minHeight: '100dvh',
          height: '100dvh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          {/* Mobile Header */}
          <div className="lg:hidden text-center mb-4 sm:mb-6">
            <div className="mb-4 sm:mb-6 text-center">
              <div className="mb-3 sm:mb-4 relative">
                <div className="relative inline-block">
                  <div className="absolute inset-0 bg-white/90 backdrop-blur-xl rounded-2xl border border-white/40 shadow-xl -inset-1"></div>
                                      <div className="relative p-1">
                      <img 
                        src="/uniware.svg" 
                        alt="Uniware Logo" 
                        className="h-20 w-20 object-contain mx-auto drop-shadow-2xl" 
                        loading="eager"
                        onError={(e) => {
                          console.error('Failed to load Uniware logo:', e);
                          // Fallback to text if image fails to load
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                      {/* Fallback text if image fails to load */}
                      <div className="h-20 w-20 mx-auto flex items-center justify-center text-[#00547a] font-bold text-sm bg-white/90 rounded-2xl border border-white/40 shadow-xl" style={{ display: 'none' }}>
                        UNIWARE
                      </div>
                    </div>
                </div>
                <h1 className="text-[#00547a] font-medium text-base tracking-wider mt-2">AI Assistant</h1>
              </div>
            </div>
          </div>

          {/* Login Card */}
          <div className={`mx-auto px-2 sm:px-0 flex-shrink-0 ${
            isPWA ? 'w-4/5 max-w-sm' : 'w-full max-w-md'
          }`}>
            <div className="px-0">
                <form onSubmit={handleLogin} noValidate autoComplete="on">
                <div className="mb-6">
                  <label htmlFor="accountName" className="block text-sm font-medium text-slate-700 mb-3 select-none">
                    Account Name
                  </label>
                  <input
                    id="accountName"
                    name="accountName"
                    type="text"
                    value={tenantCode}
                    onChange={(e) => setTenantCode(e.target.value)}
                    className="w-full px-0 py-4 bg-transparent border-0 border-b-2 border-slate-300 focus:border-[#00547a] focus:outline-none transition-all duration-300 text-slate-800 placeholder-slate-400 text-[16px] touch-manipulation"
                    placeholder="Enter your account name"
                    required
                    disabled={isLoading}
                    autoComplete="organization"
                    spellCheck="false"
                    autoCapitalize="none"
                    aria-describedby="accountName-help"
                  />
                </div>

                <div className="mb-6">
                  <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-3 select-none">
                    Username
                  </label>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-0 py-4 bg-transparent border-0 border-b-2 border-slate-300 focus:border-[#00547a] focus:outline-none transition-all duration-300 text-slate-800 placeholder-slate-400 text-[16px] touch-manipulation"
                    placeholder="Enter your username"
                    required
                    disabled={isLoading}
                    autoComplete="username"
                    spellCheck="false"
                    autoCapitalize="none"
                    inputMode="text"
                    aria-describedby="username-help"
                  />
                </div>

                <div className="mb-6">
                  <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-3 select-none">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-0 py-4 pr-12 bg-transparent border-0 border-b-2 border-slate-300 focus:border-[#00547a] focus:outline-none transition-all duration-300 text-slate-800 placeholder-slate-400 text-[16px] touch-manipulation"
                      placeholder="Enter your password"
                      required
                      disabled={isLoading}
                      autoComplete="current-password"
                      spellCheck="false"
                      autoCapitalize="none"
                      aria-describedby="password-help"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-0 top-1/2 transform -translate-y-1/2 p-2 text-slate-400 hover:text-slate-600 transition-colors duration-200 focus:outline-none rounded-lg touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center"
                      disabled={isLoading}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      tabIndex={0}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-10">
                  <button
                    type="submit"
                    className="w-full flex justify-center items-center py-4 px-6 text-[16px] font-semibold text-white bg-gradient-to-br from-[#00547a] via-[#00547a] to-[#0066cc] hover:from-[#004a6b] hover:to-[#005bb5] focus:ring-2 focus:ring-[#00547a]/40 rounded-xl transition-all duration-300 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation min-h-[52px] transform active:scale-95 shadow-lg hover:shadow-xl hover:shadow-[#00547a]/30"
                    disabled={isLoading}
                    aria-describedby="login-status"
                  >
                    {isLoading ? (
                      <div className="flex items-center">
                        <svg
                          className="animate-spin mr-3"
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path d="M12 2V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          <path d="M12 18V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          <path d="M4.93 4.93L7.76 7.76" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          <path d="M16.24 16.24L19.07 19.07" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          <path d="M2 12H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          <path d="M18 12H22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          <path d="M4.93 19.07L7.76 16.24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          <path d="M16.24 7.76L19.07 4.93" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                        Signing in...
                      </div>
                    ) : (
                      <div className="flex items-center">
                        Sign In
                        <ArrowRight className="w-5 h-5 ml-3" />
                      </div>
                    )}
                  </button>
                </div>

                {/* Hidden helper texts for screen readers */}
                <div className="sr-only">
                  <div id="accountName-help">Enter your organization's account name</div>
                  <div id="username-help">Enter your login username</div>
                  <div id="password-help">Enter your account password</div>
                  <div id="login-status" aria-live="polite">
                    {isLoading ? "Signing in, please wait..." : "Ready to sign in"}
                  </div>
                </div>
                </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
