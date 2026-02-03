/**
 * Login Page
 * 
 * Retro 8-bit styled authentication page.
 * Supports email/password and Google OAuth.
 */
'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

type AuthMode = 'login' | 'register';

export function LoginPage() {
  const { loginWithGoogle, loginWithEmail, registerWithEmail, isLoading, error, clearError } = useAuth();
  
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState('');
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    clearError();
    
    if (!email || !password) {
      setLocalError('Please fill in all fields');
      return;
    }
    
    if (mode === 'register') {
      if (password !== confirmPassword) {
        setLocalError('Passwords do not match');
        return;
      }
      if (password.length < 6) {
        setLocalError('Password must be at least 6 characters');
        return;
      }
      
      try {
        await registerWithEmail(email, password);
      } catch {
        // Error handled by context
      }
    } else {
      try {
        await loginWithEmail(email, password);
      } catch {
        // Error handled by context
      }
    }
  };
  
  const handleGoogleLogin = async () => {
    setLocalError('');
    clearError();
    
    try {
      await loginWithGoogle();
    } catch {
      // Error handled by context
    }
  };
  
  const toggleMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    setLocalError('');
    clearError();
  };
  
  const displayError = localError || error;
  
  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
      }}
    >
      {/* Login Panel */}
      <div className="bg-black/60 backdrop-blur-sm rounded-lg p-8 border-2 border-white/20 w-full max-w-md">
        
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="font-mono text-3xl text-white font-bold mb-2">
            🏰 HABITCITY
          </h1>
          <p className="font-mono text-sm text-white/60">
            Your habits shape your city
          </p>
        </div>
        
        {/* Divider */}
        <div className="border-t border-white/20 mb-6" />
        
        {/* Error Display */}
        {displayError && (
          <div 
            className="mb-4 p-3 bg-red-500/20 border-2 border-red-500/50 rounded-lg animate-pulse"
          >
            <p className="font-mono text-sm text-red-400 text-center">
              ⚠️ {displayError}
            </p>
          </div>
        )}
        
        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email Input */}
          <div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="📧 EMAIL"
              className="
                w-full px-4 py-3
                bg-white/10 border-2 border-white/20 rounded-lg
                font-mono text-white placeholder-white/40
                focus:border-white/50 focus:outline-none
                transition-colors
              "
              disabled={isLoading}
            />
          </div>
          
          {/* Password Input */}
          <div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="🔒 PASSWORD"
              className="
                w-full px-4 py-3
                bg-white/10 border-2 border-white/20 rounded-lg
                font-mono text-white placeholder-white/40
                focus:border-white/50 focus:outline-none
                transition-colors
              "
              disabled={isLoading}
            />
          </div>
          
          {/* Confirm Password (Register only) */}
          {mode === 'register' && (
            <div>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="🔒 CONFIRM PASSWORD"
                className="
                  w-full px-4 py-3
                  bg-white/10 border-2 border-white/20 rounded-lg
                  font-mono text-white placeholder-white/40
                  focus:border-white/50 focus:outline-none
                  transition-colors
                "
                disabled={isLoading}
              />
            </div>
          )}
          
          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="
              w-full px-4 py-4
              bg-gradient-to-b from-green-500 to-green-600
              border-4 border-green-700
              font-mono text-white font-bold text-lg
              rounded-lg
              transition-transform
              active:translate-y-1
              disabled:opacity-50 disabled:cursor-not-allowed
            "
            style={{ 
              boxShadow: '4px 4px 0 #2E7D32',
            }}
          >
            {isLoading ? (
              <span className="animate-pulse">⏳ LOADING...</span>
            ) : mode === 'login' ? (
              '🚀 ENTER CITY'
            ) : (
              '🏗️ BUILD CITY'
            )}
          </button>
        </form>
        
        {/* Divider with OR */}
        <div className="flex items-center my-6">
          <div className="flex-1 border-t border-white/20" />
          <span className="font-mono text-sm text-white/40 px-4">OR</span>
          <div className="flex-1 border-t border-white/20" />
        </div>
        
        {/* Google Button */}
        <button
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="
            w-full px-4 py-4
            bg-gradient-to-b from-white/20 to-transparent
            border-4 border-white/30
            font-mono text-white font-bold text-lg
            rounded-lg
            transition-all
            hover:border-white/60
            active:translate-y-1
            disabled:opacity-50 disabled:cursor-not-allowed
          "
          style={{ 
            boxShadow: '4px 4px 0 #1565C0',
          }}
        >
          🔵 CONTINUE WITH GOOGLE
        </button>
        
        {/* Mode Toggle */}
        <div className="mt-6 text-center">
          <button
            onClick={toggleMode}
            className="font-mono text-sm text-white/60 hover:text-white transition-colors"
            disabled={isLoading}
          >
            {mode === 'login' ? (
              <>Don&apos;t have an account? <span className="text-green-400">Sign up</span></>
            ) : (
              <>Already have an account? <span className="text-blue-400">Log in</span></>
            )}
          </button>
        </div>
        
        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="font-mono text-xs text-white/40">
            🌟 Your habits shape your city 🌟
          </p>
        </div>
      </div>
    </div>
  );
}
