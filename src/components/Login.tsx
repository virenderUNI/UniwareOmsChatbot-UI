import React, { useState,useEffect } from 'react';
import toast from 'react-hot-toast';
// Using same logo as chat screen for consistency
import { useAuth } from './AuthContext';
import { ENDPOINTS } from '../api/endpoints';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';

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
  const [webViewHeader, setWebViewHeader] = useState(false);
  const { login } = useAuth();

  useEffect(() => {
    const stored = localStorage.getItem('webViewHeader');
    console.log("webview value check : ",stored)
    setWebViewHeader(stored === 'true');
  }, []);


  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch(ENDPOINTS.LOGIN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantCode, username, password }),
      });
      const data: LoginResponse = await response.json();

      if (response.ok && data.userId && data.sessionId) {
        login(data.userId, tenantCode, data.sessionId);
      } else {
        throw new Error(data.detail || 'Invalid credentials');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to connect to server';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full w-full bg-gradient-to-br from-slate-50/80 via-white/90 to-blue-50/80 backdrop-blur-sm overflow-hidden relative border-0 sm:border sm:border-white/30 shadow-2xl sm:rounded-2xl">
      {/* Main Content Grid */}
      <div className="relative z-10 h-full grid lg:grid-cols-2 min-h-screen lg:min-h-full overflow-y-auto">
        {/* Left Side - Branding & Visual */}
        <div className="hidden lg:flex flex-col justify-center items-center p-12 relative">
          <div className="text-center max-w-md">
            {!webViewHeader && (
              <div className="mb-12 text-center">
                <div className="mb-8">
                  <img src="/uniware.svg" alt="Uniware Logo" className="h-48 w-48 object-contain mx-auto drop-shadow-2xl" loading="lazy" />
                  <h1 className="text-[#00547a] font-medium text-lg tracking-wider -mt-20">Copilot</h1>
                </div>
              </div>
            )}
            <p className="text-slate-600 text-lg leading-relaxed mb-8">
              Next-generation order management platform designed for modern businesses
            </p>
            <div className="grid grid-cols-1 gap-4 text-sm">
              <div className="bg-white/80 backdrop-blur-md rounded-xl p-4 border border-white/60 shadow-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-gradient-to-r from-[#00547a] to-[#0066cc] rounded-full"></div>
                  <span className="text-slate-700 font-medium">AI-Powered Insights</span>
                </div>
              </div>
              <div className="bg-white/80 backdrop-blur-md rounded-xl p-4 border border-white/60 shadow-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-gradient-to-r from-[#0066cc] to-[#0056b3] rounded-full"></div>
                  <span className="text-slate-700 font-medium">Real-time Analytics</span>
                </div>
              </div>
              <div className="bg-white/80 backdrop-blur-md rounded-xl p-4 border border-white/60 shadow-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-gradient-to-r from-[#00547a] to-[#0056b3] rounded-full"></div>
                  <span className="text-slate-700 font-medium">Enterprise Security</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="flex flex-col justify-center items-center p-6 sm:p-8 lg:p-12 min-h-screen lg:min-h-full safe-area-inset relative">
          {/* Mobile Header */}
          <div className="lg:hidden text-center mb-4 sm:mb-6">
            {!webViewHeader && (
              <div className="mb-4 sm:mb-6 text-center">
                <div className="mb-3 sm:mb-4">
                  <img src="/uniware.svg" alt="Uniware Logo" className="h-16 w-16 sm:h-20 sm:w-20 object-contain mx-auto drop-shadow-2xl" loading="lazy" />
                  <h1 className="text-[#00547a] font-medium text-sm sm:text-base tracking-wider -mt-6 sm:-mt-7">Copilot</h1>
                </div>
              </div>
            )}
          </div>

          {/* Login Card */}
          <div className="w-full max-w-md mx-auto px-4 sm:px-0 flex-shrink-0">
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/60 p-5 sm:p-6 lg:p-8">
              <div className="text-center mb-5 sm:mb-6">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-2">Welcome Back</h2>
                <p className="text-sm sm:text-base text-slate-600">Sign in to continue</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-5 sm:space-y-6" noValidate autoComplete="on">
                <div>
                  <label htmlFor="accountName" className="block text-sm font-medium text-slate-700 mb-2 select-none">
                    Account Name
                  </label>
                  <input
                    id="accountName"
                    name="accountName"
                    type="text"
                    value={tenantCode}
                    onChange={(e) => setTenantCode(e.target.value)}
                    className="w-full px-4 py-3 bg-white/70 backdrop-blur-md border border-white/60 rounded-xl shadow-lg focus:outline-none focus:ring-2 focus:ring-[#00547a]/40 focus:border-[#00547a]/60 focus:bg-white/90 hover:bg-white/80 transition-all duration-300 text-slate-800 placeholder-slate-500 min-h-[48px] text-[16px] touch-manipulation select-none"
                    placeholder="Enter your account name"
                    required
                    disabled={isLoading}
                    autoComplete="organization"
                    spellCheck="false"
                    autoCapitalize="none"
                    aria-describedby="accountName-help"
                  />
                </div>

                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-2 select-none">
                    Username
                  </label>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-4 py-3 bg-white/70 backdrop-blur-md border border-white/60 rounded-xl shadow-lg focus:outline-none focus:ring-2 focus:ring-[#00547a]/40 focus:border-[#00547a]/60 focus:bg-white/90 hover:bg-white/80 transition-all duration-300 text-slate-800 placeholder-slate-500 min-h-[48px] text-[16px] touch-manipulation select-none"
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

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2 select-none">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-3 pr-12 bg-white/70 backdrop-blur-md border border-white/60 rounded-xl shadow-lg focus:outline-none focus:ring-2 focus:ring-[#00547a]/40 focus:border-[#00547a]/60 focus:bg-white/90 hover:bg-white/80 transition-all duration-300 text-slate-800 placeholder-slate-500 min-h-[48px] text-[16px] touch-manipulation select-none"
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
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 text-slate-400 hover:text-slate-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#00547a]/40 rounded-lg touch-manipulation select-none tap-highlight-transparent min-w-[44px] min-h-[44px] flex items-center justify-center"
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

                <div className="mt-8">
                  <button
                    type="submit"
                    className="w-full flex justify-center items-center py-3 sm:py-4 px-6 border border-white/20 rounded-xl sm:rounded-2xl shadow-lg text-[16px] font-medium text-white bg-gradient-to-r from-[#00547a] via-[#0066cc] to-[#0056b3] hover:from-[#0056b3] hover:to-[#0066cc] hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00547a]/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform active:scale-95 backdrop-blur-sm min-h-[48px] sm:min-h-[52px] touch-manipulation select-none tap-highlight-transparent"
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
