import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail, RefreshCw, Shield, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCase } from '../../context/CaseContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { validateEmail, validateOtp, validatePassword } from '../../utils/validation';

export const AuthModal = ({ onSuccess }) => {
  const navigate = useNavigate();
  const { switchCase } = useCase();
  const {
    isAuthModalOpen, closeAuthModal, activeAuthTab, setActiveAuthTab,
    pendingCaseId, setPendingCaseId, targetRedirectRoute, setTargetRedirectRoute,
    pendingAuthData, isOtpMode, otpRecipientEmail, otpCooldownSeconds,
    serverEmailConfigured, initiateSignUp, initiateSignInWithOtp,
    verifyOtp, resendOtp, cancelOtp,
  } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [badge, setBadge] = useState('');
  const [department, setDepartment] = useState('Cyber & Special Crimes Division');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const passwordErrors = useMemo(() => validatePassword(password), [password]);

  if (!isAuthModalOpen) return null;

  const finishSignIn = () => {
    if (pendingCaseId) { switchCase(pendingCaseId); setPendingCaseId(null); }
    const destination = targetRedirectRoute || '/cases';
    setTargetRedirectRoute(null);
    if (onSuccess) onSuccess(destination);
    else navigate(destination);
  };

  const requestSignInCode = async event => {
    event.preventDefault();
    const normalized = email.trim().toLowerCase();
    const validationError = validateEmail(normalized);
    if (validationError) return setError(validationError);
    setLoading(true); setError(''); setStatus('');
    try {
      const result = await initiateSignInWithOtp(normalized);
      if (!result.success) setError(result.error || 'Unable to send verification code.');
      else setStatus('A verification code was sent. Check your inbox and spam folder.');
    } catch { setError('Could not reach the authentication service.'); }
    finally { setLoading(false); }
  };

  const requestSignupCode = async event => {
    event.preventDefault();
    const normalizedName = name.trim().replace(/\s+/g, ' ');
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedName.length < 3 || normalizedName.length > 50) return setError('Name must be 3–50 characters.');
    const emailError = validateEmail(normalizedEmail);
    if (emailError) return setError(emailError);
    if (passwordErrors.length) return setError(passwordErrors[0]);
    if (password !== confirmPassword) return setError('Passwords do not match.');
    setLoading(true); setError(''); setStatus('');
    try {
      const result = await initiateSignUp({ name: normalizedName, email: normalizedEmail, password, badgeNumber: badge, department });
      if (!result.success) setError(result.error || 'Unable to send verification code.');
      else setStatus('A verification code was sent. Your account will be activated after verification.');
    } catch { setError('Could not reach the authentication service.'); }
    finally { setLoading(false); }
  };

  const confirmOtp = async event => {
    event.preventDefault();
    const validationError = validateOtp(otp);
    if (validationError) return setError(validationError);
    setLoading(true); setError(''); setStatus('');
    try {
      const result = await verifyOtp(otp);
      if (!result.success) setError(result.error || 'Verification failed.');
      else finishSignIn();
    } catch { setError('Could not verify the code. Try again.'); }
    finally { setLoading(false); }
  };

  const resendCode = async () => {
    if (otpCooldownSeconds > 0 || loading) return;
    setLoading(true); setError(''); setStatus('');
    try {
      const result = await resendOtp();
      if (!result.success) setError(result.error || 'Could not resend code.');
      else setStatus('A new verification code was sent.');
    } catch { setError('Could not resend the verification code.'); }
    finally { setLoading(false); }
  };

  const switchTab = tab => { setActiveAuthTab(tab); setError(''); setStatus(''); };
  const inputClass = 'w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/70';
  const iconInputClass = `${inputClass} pl-10`;

  return (
    <Modal isOpen={isAuthModalOpen} onClose={closeAuthModal} title={isOtpMode ? 'EMAIL OTP VERIFICATION' : activeAuthTab === 'signup' ? 'CREATE INVESTIGATOR ACCOUNT' : 'INVESTIGATOR SIGN IN'} subtitle="CASEX DIGITAL INVESTIGATION PLATFORM" maxWidth="md">
      <div className="space-y-5">
        <div className="flex items-center gap-3 rounded-xl border border-cyan-400/15 bg-cyan-400/[.04] p-3 text-xs text-slate-300">
          <Shield className="h-5 w-5 shrink-0 text-cyan-300" />
          <span>Email OTP is required. A browser-saved profile or password alone cannot sign you in.</span>
        </div>
        {!serverEmailConfigured && <div className="rounded-xl border border-amber-400/25 bg-amber-400/[.06] p-3 text-xs text-amber-100">Email delivery is not configured on the server. An administrator must add SMTP settings before OTP sign-in can work.</div>}
        {error && <div role="alert" className="flex gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}
        {status && <div role="status" className="flex gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[.06] p-3 text-xs text-emerald-200"><CheckCircle2 className="h-4 w-4 shrink-0" />{status}</div>}

        {isOtpMode ? (
          <form onSubmit={confirmOtp} className="space-y-4">
            <p className="text-sm text-slate-300">Enter the six digit code sent to <strong className="text-cyan-200">{otpRecipientEmail || pendingAuthData?.email}</strong>.</p>
            <label className="relative block"><KeyRound className="absolute left-3 top-3 h-4 w-4 text-cyan-300" /><input autoFocus autoComplete="one-time-code" inputMode="numeric" maxLength={6} pattern="[0-9]{6}" value={otp} onChange={event => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} className={`${iconInputClass} text-center font-mono text-xl tracking-[.5em]`} placeholder="000000" aria-label="Six-digit verification code" required /></label>
            <Button type="submit" variant="primary" size="lg" loading={loading} disabled={otp.length !== 6} className="w-full" icon={<ArrowRight className="h-4 w-4" />}>VERIFY CODE</Button>
            <div className="flex items-center justify-between text-xs"><button type="button" onClick={() => { cancelOtp(); setOtp(''); setError(''); }} className="inline-flex items-center gap-1 text-slate-400 hover:text-white"><ArrowLeft className="h-3.5 w-3.5" /> Back</button><button type="button" onClick={resendCode} disabled={loading || otpCooldownSeconds > 0} className="inline-flex items-center gap-1 text-cyan-300 disabled:opacity-50"><RefreshCw className="h-3.5 w-3.5" />{otpCooldownSeconds > 0 ? `Resend in ${otpCooldownSeconds}s` : 'Resend code'}</button></div>
          </form>
        ) : activeAuthTab === 'signup' ? (
          <form onSubmit={requestSignupCode} className="space-y-3">
            <label className="relative block"><User className="absolute left-3 top-3 h-4 w-4 text-slate-500" /><input autoComplete="name" value={name} onChange={event => setName(event.target.value)} className={iconInputClass} placeholder="Full name" required maxLength={50} /></label>
            <label className="relative block"><Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" /><input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} className={iconInputClass} placeholder="Investigator email" required /></label>
            <label className="relative block"><User className="absolute left-3 top-3 h-4 w-4 text-slate-500" /><input value={badge} onChange={event => setBadge(event.target.value)} className={iconInputClass} placeholder="Badge number (optional)" maxLength={30} /></label>
            <input value={department} onChange={event => setDepartment(event.target.value)} className={inputClass} placeholder="Department" maxLength={100} />
            <label className="relative block"><Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" /><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} className={`${iconInputClass} pr-10`} placeholder="Password" required maxLength={64} /><button type="button" onClick={() => setShowPassword(value => !value)} className="absolute right-3 top-2.5 text-slate-500" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></label>
            {password && <div className="rounded-lg border border-white/10 bg-black/20 p-3 text-[11px] text-slate-400"><p className="mb-2 text-cyan-200">Password requirements</p><ul className="grid grid-cols-2 gap-1">{[['8–64 characters', password.length >= 8 && password.length <= 64], ['Uppercase letter', /[A-Z]/.test(password)], ['Lowercase letter', /[a-z]/.test(password)], ['Number', /\d/.test(password)], ['Special character', /[^A-Za-z0-9]/.test(password)]].map(([label, valid]) => <li key={label} className={valid ? 'text-emerald-300' : 'text-slate-500'}>{valid ? '✓' : '•'} {label}</li>)}</ul></div>}
            <label className="relative block"><Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" /><input type={showConfirm ? 'text' : 'password'} autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} className={`${iconInputClass} pr-10`} placeholder="Confirm password" required maxLength={64} /><button type="button" onClick={() => setShowConfirm(value => !value)} className="absolute right-3 top-2.5 text-slate-500" aria-label={showConfirm ? 'Hide confirmation' : 'Show confirmation'}>{showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></label>
            {confirmPassword && password !== confirmPassword && <p className="text-xs text-rose-300">Passwords do not match.</p>}
            <Button type="submit" variant="primary" size="lg" loading={loading} disabled={loading || passwordErrors.length > 0 || password !== confirmPassword} className="w-full" icon={<ArrowRight className="h-4 w-4" />}>CREATE ACCOUNT & SEND OTP</Button>
            <p className="text-center text-xs text-slate-400">Already registered? <button type="button" onClick={() => switchTab('signin')} className="text-cyan-300 underline">Sign in with email OTP</button></p>
          </form>
        ) : (
          <form onSubmit={requestSignInCode} className="space-y-4">
            <label className="relative block"><Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" /><input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} className={iconInputClass} placeholder="Investigator email" required /></label>
            <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full" icon={<ArrowRight className="h-4 w-4" />}>SEND EMAIL OTP</Button>
            <p className="text-center text-xs text-slate-400">New to CaseX? <button type="button" onClick={() => switchTab('signup')} className="text-cyan-300 underline">Create an account</button></p>
          </form>
        )}
      </div>
    </Modal>
  );
};
