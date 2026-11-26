import React, { useState } from 'react';
import {
  AtSign,
  Lock,
  Eye,
  EyeOff,
  Check,
  ArrowRight,
  Fingerprint,
  ShieldCheck,
  ArrowLeft,
  Radio,
} from 'lucide-react';
import { RingramLogo } from './RingramLogo';
import {
  isSupabaseConfigured,
  signInWithOAuthSupabase,
  signInWithSupabase,
  signUpWithSupabase,
} from '../services/ringramSupabase';

interface AuthViewProps {
  onAuthenticated: (handle?: string) => void;
  onCancel?: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({
  onAuthenticated,
  onCancel,
}) => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('maya@ringram.io');
  const [handle, setHandle] = useState('mayavance');
  const [displayName, setDisplayName] = useState('Maya Vance');
  const [passcode, setPasscode] = useState('obsidian-orbit-09');
  const [showPasscode, setShowPasscode] = useState(false);
  const [keepOrbitActive, setKeepOrbitActive] = useState(true);
  const [authPhase, setAuthPhase] = useState<'idle' | 'aligning' | 'locked'>('idle');
  const [biometricActive, setBiometricActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authPhase !== 'idle') return;
    setErrorMsg(null);
    setInfoMsg(null);

    if (!isSupabaseConfigured) {
      setAuthPhase('aligning');
      setTimeout(() => {
        setAuthPhase('locked');
        setTimeout(() => {
          onAuthenticated(handle.trim() || email.split('@')[0] || 'mayavance');
        }, 450);
      }, 650);
      return;
    }

    setAuthPhase('aligning');
    try {
      if (isRegister) {
        const res = await signUpWithSupabase({
          email,
          password: passcode,
          handle,
          name: displayName,
        });
        if (res.session) {
          setAuthPhase('locked');
          setTimeout(() => {
            onAuthenticated(handle.trim());
          }, 350);
        } else {
          setAuthPhase('idle');
          setInfoMsg(
            'Account created. Please check your email inbox to confirm your address before signing in.'
          );
        }
      } else {
        await signInWithSupabase(email, passcode);
        setAuthPhase('locked');
        setTimeout(() => {
          onAuthenticated();
        }, 350);
      }
    } catch (err) {
      setAuthPhase('idle');
      setErrorMsg(
        err instanceof Error ? err.message : 'Authentication failed. Check your credentials.'
      );
    }
  };

  const handleBiometric = () => {
    if (isSupabaseConfigured) {
      setErrorMsg('Enter your email and password or continue with OAuth to authenticate with Supabase.');
      return;
    }
    setBiometricActive(true);
    setTimeout(() => {
      onAuthenticated('mayavance');
    }, 550);
  };

  const handleOAuth = async (provider: 'google' | 'apple') => {
    setErrorMsg(null);
    if (!isSupabaseConfigured) {
      onAuthenticated('mayavance');
      return;
    }
    try {
      await signInWithOAuthSupabase(provider);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : `Unable to start ${provider} sign-in.`
      );
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#141318] text-[#e6e1e8] relative overflow-x-hidden flex flex-col items-center justify-center px-4 py-8">
      {/* Ambient Background Halos */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-32 -left-20 w-80 h-80 rounded-full bg-[#b76dff]/20 blur-[110px]" />
        <div className="absolute top-1/3 -right-24 w-88 h-88 rounded-full bg-[#ae05c6]/20 blur-[130px]" />
        <div className="absolute -bottom-24 left-1/4 w-72 h-72 rounded-full bg-[#842bd2]/25 blur-[120px]" />
      </div>

      {/* Top Back Button */}
      {onCancel && (
        <div className="w-full max-w-md mb-4 relative z-10 flex items-center justify-between">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 px-4 rounded-full bg-[#1c1b20]/80 hover:bg-[#2b292f] text-[#e6e1e8] text-xs font-semibold flex items-center gap-1.5 backdrop-blur-xl transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Feed</span>
          </button>
        </div>
      )}

      <div className="w-full max-w-md relative z-10 flex flex-col items-center">
        {/* Emblem */}
        <div className="flex flex-col items-center justify-center pb-6 relative">
          <div className="relative w-24 h-24 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#b76dff]/30 via-[#ae05c6]/20 to-[#009eb9]/20 blur-2xl" />
            <RingramLogo
              className="w-full h-full relative z-10 drop-shadow-[0_0_20px_rgba(183,109,255,0.45)]"
              animated
            />
          </div>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-[#f0dbff] via-[#e6e1e8] to-[#cfc2d6]">
            RINGRAM
          </h1>
          <p className="text-sm text-[#cfc2d6] mt-1">
            {isRegister
              ? 'Create your nocturnal creator frequency'
              : 'Enter the Orbit · Synced Frequency'}
          </p>
        </div>

        {/* Auth Card */}
        <div className="w-full bg-[#1c1b20]/85 backdrop-blur-2xl rounded-3xl p-6 sm:p-7 shadow-2xl relative overflow-hidden flex flex-col gap-5">
          {errorMsg && (
            <div
              role="alert"
              className="px-4 py-2.5 rounded-2xl bg-[#93000a]/40 text-[#ffdad6] text-xs leading-snug"
            >
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              className="px-4 py-2.5 rounded-2xl bg-[#004e5c]/50 text-[#acedff] text-xs leading-snug"
            >
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="ringramEmail"
                className="text-xs font-semibold text-[#cfc2d6] px-1"
              >
                Email Address
              </label>
              <div className="relative flex items-center">
                <AtSign className="w-4 h-4 text-[#ddb7ff] absolute left-4 pointer-events-none" />
                <input
                  id="ringramEmail"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="signal@ringram.io"
                  className="w-full h-12 pl-11 pr-4 rounded-full bg-[#201f24] text-sm text-[#e6e1e8] placeholder:text-[#988d9f] focus:outline-none focus:ring-2 focus:ring-[#ddb7ff]/50"
                />
              </div>
            </div>

            {isRegister && (
              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="ringramHandle"
                    className="text-xs font-semibold text-[#cfc2d6] px-1"
                  >
                    Handle
                  </label>
                  <input
                    id="ringramHandle"
                    type="text"
                    required
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    placeholder="mayavance"
                    className="w-full h-11 px-4 rounded-full bg-[#201f24] text-sm text-[#e6e1e8] placeholder:text-[#988d9f] focus:outline-none focus:ring-2 focus:ring-[#ddb7ff]/50"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="ringramDisplayName"
                    className="text-xs font-semibold text-[#cfc2d6] px-1"
                  >
                    Display Name
                  </label>
                  <input
                    id="ringramDisplayName"
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Maya Vance"
                    className="w-full h-11 px-4 rounded-full bg-[#201f24] text-sm text-[#e6e1e8] placeholder:text-[#988d9f] focus:outline-none focus:ring-2 focus:ring-[#ddb7ff]/50"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between px-1">
                <label
                  htmlFor="ringramKey"
                  className="text-xs font-semibold text-[#cfc2d6]"
                >
                  Passcode
                </label>
                {!isRegister && !isSupabaseConfigured && (
                  <button
                    type="button"
                    onClick={() => setPasscode('obsidian-orbit-09')}
                    className="text-xs text-[#ddb7ff] hover:text-[#f0dbff]"
                  >
                    Fill Demo Key
                  </button>
                )}
              </div>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-[#ddb7ff] absolute left-4 pointer-events-none" />
                <input
                  id="ringramKey"
                  type={showPasscode ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full h-12 pl-11 pr-12 rounded-full bg-[#201f24] text-sm text-[#e6e1e8] placeholder:text-[#988d9f] focus:outline-none focus:ring-2 focus:ring-[#ddb7ff]/50"
                />
                <button
                  type="button"
                  aria-label="Toggle passcode visibility"
                  onClick={() => setShowPasscode((s) => !s)}
                  className="absolute right-2 w-9 h-9 rounded-full flex items-center justify-center text-[#cfc2d6] hover:text-[#ddb7ff]"
                >
                  {showPasscode ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between px-1">
              <button
                type="button"
                onClick={() => setKeepOrbitActive((k) => !k)}
                className="flex items-center gap-2 text-xs text-[#cfc2d6]"
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                    keepOrbitActive
                      ? 'bg-[#b76dff] text-[#2c0051]'
                      : 'bg-[#2b292f] text-transparent'
                  }`}
                >
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
                <span>Keep Orbit Active</span>
              </button>

              <span className="text-xs text-[#4cd7f6] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Encrypted</span>
              </span>
            </div>

            <button
              type="submit"
              disabled={authPhase !== 'idle'}
              className="w-full h-12 mt-1 rounded-full bg-gradient-to-r from-[#b76dff] via-[#842bd2] to-[#ae05c6] text-[#f0dbff] text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-[#b76dff]/30 hover:opacity-95 active:scale-[0.98] transition-all"
            >
              {authPhase === 'idle' && (
                <>
                  <span>{isRegister ? 'Create RINGRAM ID' : 'Enter Orbit'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
              {authPhase === 'aligning' && <span>Aligning Orbit...</span>}
              {authPhase === 'locked' && (
                <>
                  <Check className="w-4 h-4 text-[#acedff]" />
                  <span className="text-[#acedff]">Orbit Locked</span>
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-[#3a383e]" />
            <span className="text-[11px] text-[#988d9f] uppercase tracking-wider">
              or quick pass
            </span>
            <div className="flex-1 h-px bg-[#3a383e]" />
          </div>

          {/* Biometric Sensor Button */}
          <button
            type="button"
            onClick={handleBiometric}
            className={`w-full py-3 px-4 rounded-full flex items-center justify-between transition-all active:scale-[0.98] ${
              biometricActive
                ? 'bg-[#b76dff]/25 ring-1 ring-[#ddb7ff]'
                : 'bg-[#201f24] hover:bg-[#2b292f]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#2b292f] flex items-center justify-center text-[#ddb7ff]">
                <Fingerprint className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-[#e6e1e8]">
                  Touch Biometric Pass
                </div>
                <div className="text-[11px] text-[#cfc2d6]">
                  Instant verification for @{handle || 'mayavance'}
                </div>
              </div>
            </div>
            <Radio className="w-4 h-4 text-[#ddb7ff]" />
          </button>

          {/* Federated Auth */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleOAuth('google')}
              className="h-11 rounded-full bg-[#2b292f] hover:bg-[#3a383e] text-xs font-semibold text-[#e6e1e8] transition-colors"
            >
              Continue with Google
            </button>
            <button
              type="button"
              onClick={() => handleOAuth('apple')}
              className="h-11 rounded-full bg-[#2b292f] hover:bg-[#3a383e] text-xs font-semibold text-[#e6e1e8] transition-colors"
            >
              Continue with Apple
            </button>
          </div>
        </div>

        {/* Toggle Sign In / Register */}
        <div className="mt-5 flex items-center gap-1.5 text-sm">
          <span className="text-[#cfc2d6]">
            {isRegister ? 'Already registered?' : 'Unregistered signal?'}
          </span>
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setInfoMsg(null);
              setIsRegister((r) => !r);
            }}
            className="font-semibold text-[#ddb7ff] hover:text-[#f0dbff] underline underline-offset-4"
          >
            {isRegister ? 'Sign In' : 'Create RINGRAM ID'}
          </button>
        </div>
      </div>
    </div>
  );
};
