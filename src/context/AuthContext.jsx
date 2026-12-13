import { jsx as _jsx } from "react/jsx-runtime";
import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { validateEmail, validatePassword } from '../utils/validation';
const AuthContext = createContext(undefined);
export const AuthProvider = ({ children }) => {
    const [registeredAccounts, setRegisteredAccounts] = useState(() => {
        try {
            const saved = localStorage.getItem('casex_registered_accounts');
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed))
                    return parsed.map(({ password: _discardedPassword, ...account }) => account);
            }
        }
        catch (e) {
            console.error(e);
        }
        return [];
    });
    const [user, setUser] = useState(null);
    const [sessionToken, setSessionToken] = useState(() => localStorage.getItem('casex_session_token'));
    const [isSessionLoading, setIsSessionLoading] = useState(() => Boolean(localStorage.getItem('casex_session_token')));
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [activeAuthTab, setActiveAuthTab] = useState('signin');
    const [pendingCaseId, setPendingCaseId] = useState(null);
    const [targetRedirectRoute, setTargetRedirectRoute] = useState(null);
    // OTP State
    const [pendingAuthData, setPendingAuthData] = useState(null);
    const [isOtpMode, setIsOtpMode] = useState(false);
    const [otpRecipientEmail, setOtpRecipientEmail] = useState(null);
    const [otpCooldownSeconds, setOtpCooldownSeconds] = useState(60);
    const [serverEmailConfigured, setServerEmailConfigured] = useState(true);
    const cooldownTimerRef = useRef(null);
    // Check email configuration status from backend
    const checkEmailConfig = useCallback(async () => {
        try {
            const res = await fetch('/api/auth/email-config-status');
            if (res.ok) {
                const data = await res.json();
                setServerEmailConfigured(!!data.configured);
            }
        }
        catch {
            // Backend status fallback
        }
    }, []);
    useEffect(() => {
        checkEmailConfig();
    }, [checkEmailConfig]);
    useEffect(() => {
        let cancelled = false;
        const restoreSession = async () => {
            const savedToken = localStorage.getItem('casex_session_token');
            if (!savedToken) { setIsSessionLoading(false); return; }
            try {
                const response = await fetch('/api/auth/session', { headers: { Authorization: `Bearer ${savedToken}` } });
                const data = response.ok ? await response.json() : null;
                if (!cancelled && data?.authenticated && data.user) {
                    setSessionToken(savedToken);
                    setUser(data.user);
                } else if (!cancelled) {
                    localStorage.removeItem('casex_session_token');
                    localStorage.removeItem('casex_auth_user');
                    setSessionToken(null);
                    setUser(null);
                }
            } catch {
                if (!cancelled) {
                    localStorage.removeItem('casex_session_token');
                    localStorage.removeItem('casex_auth_user');
                    setSessionToken(null);
                    setUser(null);
                }
            } finally {
                if (!cancelled) setIsSessionLoading(false);
            }
        };
        restoreSession();
        return () => { cancelled = true; };
    }, []);
    // Sync registered accounts to storage
    useEffect(() => {
        localStorage.setItem('casex_registered_accounts', JSON.stringify(registeredAccounts.map(({ password: _discardedPassword, ...account }) => account)));
    }, [registeredAccounts]);
    // Sync active user to storage
    useEffect(() => {
        if (user && sessionToken && !isSessionLoading) {
            localStorage.setItem('casex_auth_user', JSON.stringify(user));
            localStorage.setItem('casex_session_token', sessionToken);
        }
        else {
            localStorage.removeItem('casex_auth_user');
            if (!sessionToken) localStorage.removeItem('casex_session_token');
        }
    }, [user, sessionToken, isSessionLoading]);
    // OTP Cooldown Timer countdown
    useEffect(() => {
        if (isOtpMode && otpCooldownSeconds > 0) {
            cooldownTimerRef.current = setTimeout(() => {
                setOtpCooldownSeconds((prev) => prev - 1);
            }, 1000);
        }
        return () => {
            if (cooldownTimerRef.current)
                clearTimeout(cooldownTimerRef.current);
        };
    }, [isOtpMode, otpCooldownSeconds]);
    // Open & Close Modal Handlers
    const openAuthModal = useCallback((targetCaseId, targetRoute, defaultTab) => {
        if (targetCaseId)
            setPendingCaseId(targetCaseId);
        if (targetRoute)
            setTargetRedirectRoute(targetRoute);
        if (defaultTab)
            setActiveAuthTab(defaultTab);
        setIsOtpMode(false);
        setPendingAuthData(null);
        setIsAuthModalOpen(true);
    }, []);
    const closeAuthModal = useCallback(() => {
        setIsAuthModalOpen(false);
        setIsOtpMode(false);
        setPendingAuthData(null);
    }, []);
    // Email OTP is the only sign-in path. A local profile/password entry is never proof of identity.
    const signInWithEmailPassword = async (email) => initiateSignInWithOtp(email);
    // 2. Initiate Sign Up with Name, Email, Password, Badge & Real Server OTP
    const initiateSignUp = async (data) => {
        const cleanName = data.name.trim().replace(/\s+/g, ' ');
        const cleanEmail = data.email.trim().toLowerCase();
        const cleanPass = data.password;
        if (cleanName.length < 3 || cleanName.length > 50)
            return { success: false, error: 'Name must be 3–50 characters.' };
        const emailError = validateEmail(cleanEmail);
        if (emailError) return { success: false, error: emailError };
        const passwordErrors = validatePassword(cleanPass);
        if (passwordErrors.length) return { success: false, error: passwordErrors[0] };
        const badge = data.badgeNumber?.trim() || `DET-${Math.floor(1000 + Math.random() * 9000)}`;
        const dept = data.department?.trim() || 'Digital Forensics & Incident Response';
        // Call Real Backend API /api/auth/send-otp
        try {
            const response = await fetch('/api/auth/send-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: cleanEmail,
                    name: cleanName,
                    badgeNumber: badge,
                    department: dept
                })
            });
            const resData = await response.json();
            if (!response.ok || !resData.success) {
                return {
                    success: false,
                    error: resData.error || 'Failed to dispatch verification code to email.'
                };
            }
            setPendingAuthData({
                mode: 'SIGNUP',
                name: cleanName,
                email: cleanEmail,
                password: cleanPass,
                badgeNumber: badge,
                department: dept
            });
            setOtpRecipientEmail(cleanEmail);
            setOtpCooldownSeconds(resData.cooldownSeconds || 60);
            setIsOtpMode(true);
            return { success: true };
        }
        catch (err) {
            return {
                success: false,
                error: `Network error: ${err.message || 'Could not connect to authentication server.'}`
            };
        }
    };
    // 3. Initiate Sign In via OTP only
    const initiateSignInWithOtp = async (email) => {
        const cleanEmail = email.trim().toLowerCase();
        if (!cleanEmail || !cleanEmail.includes('@')) {
            return { success: false, error: 'Valid official email address is required.' };
        }
        const existingAccount = registeredAccounts.find((a) => a.email.toLowerCase() === cleanEmail);
        try {
            const response = await fetch('/api/auth/send-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: cleanEmail,
                    name: existingAccount?.name
                })
            });
            const resData = await response.json();
            if (!response.ok || !resData.success) {
                return {
                    success: false,
                    error: resData.error || 'Failed to dispatch verification code.'
                };
            }
            setPendingAuthData({
                mode: 'SIGNIN',
                email: cleanEmail,
                name: existingAccount?.name || 'Investigator'
            });
            setOtpRecipientEmail(cleanEmail);
            setOtpCooldownSeconds(resData.cooldownSeconds || 60);
            setIsOtpMode(true);
            return { success: true };
        }
        catch (err) {
            return {
                success: false,
                error: `Server connection error: ${err.message || 'Unable to request code.'}`
            };
        }
    };
    // 4. Verify Entered OTP with Real Backend POST /api/auth/verify-otp
    const verifyOtp = async (enteredCode) => {
        const cleanCode = enteredCode.trim().replace(/\D/g, '');
        if (!cleanCode || cleanCode.length !== 6) {
            return { success: false, error: 'Please enter the complete 6-digit verification code.' };
        }
        const targetEmail = pendingAuthData?.email || otpRecipientEmail || '';
        if (!targetEmail) {
            return { success: false, error: 'No active authentication session. Please request a new code.' };
        }
        try {
            const response = await fetch('/api/auth/verify-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: targetEmail,
                    otp: cleanCode,
                    name: pendingAuthData?.name,
                    badgeNumber: pendingAuthData?.badgeNumber,
                    department: pendingAuthData?.department
                })
            });
            const data = await response.json();
            if (!response.ok || !data.success || !data.token || !data.user) {
                return {
                    success: false,
                    error: data.error || 'Invalid verification code. Please check your email and retry.'
                };
            }
            // Successful verification! Create or sync local record
            if (pendingAuthData?.mode === 'SIGNUP') {
                const newAccount = {
                    id: data.user?.id || `usr-${Date.now().toString().slice(-4)}`,
                    name: pendingAuthData.name || 'Investigator',
                    email: pendingAuthData.email,
                    badgeNumber: pendingAuthData.badgeNumber || `DET-${Math.floor(1000 + Math.random() * 9000)}`,
                    rank: 'Special Forensic Investigator',
                    department: pendingAuthData.department || 'Digital Forensics & Cyber Intelligence',
                    clearanceLevel: 'LEVEL 5 - TOP SECRET // FORENSIC',
                    avatar: data.user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
                    createdAt: new Date().toISOString().split('T')[0],
                    stats: {
                        casesInvestigated: 0,
                        casesSolved: 0,
                        activeCases: 1,
                        evidenceCollected: 0
                    }
                };
                setRegisteredAccounts((prev) => [newAccount, ...prev.filter((a) => a.email.toLowerCase() !== targetEmail)]);
            }
            const verifiedUser = data.user || {
                id: `usr-${Date.now().toString().slice(-4)}`,
                name: pendingAuthData?.name || 'Investigator',
                email: targetEmail,
                avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
                badgeNumber: pendingAuthData?.badgeNumber || 'DET-7091',
                rank: 'Special Forensic Investigator',
                department: pendingAuthData?.department || 'Cyber & Special Crimes Division',
                clearanceLevel: 'LEVEL 5 - TOP SECRET // FORENSIC',
                joinedDate: 'October 2024',
                stats: {
                    casesInvestigated: 1,
                    casesSolved: 0,
                    activeCases: 1,
                    evidenceCollected: 10
                }
            };
            setSessionToken(data.token);
            setUser(verifiedUser);
            setIsOtpMode(false);
            setIsAuthModalOpen(false);
            setPendingAuthData(null);
            return { success: true, user: verifiedUser };
        }
        catch (err) {
            return {
                success: false,
                error: `Verification error: ${err.message || 'Could not verify code with server.'}`
            };
        }
    };
    // 5. Resend OTP with Real Backend POST /api/auth/send-otp
    const resendOtp = async () => {
        const targetEmail = pendingAuthData?.email || otpRecipientEmail || '';
        if (!targetEmail) {
            return { success: false, error: 'No recipient email specified.' };
        }
        try {
            const response = await fetch('/api/auth/send-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: targetEmail,
                    name: pendingAuthData?.name,
                    badgeNumber: pendingAuthData?.badgeNumber,
                    department: pendingAuthData?.department
                })
            });
            const resData = await response.json();
            if (!response.ok || !resData.success) {
                return {
                    success: false,
                    error: resData.error || 'Failed to resend verification code.'
                };
            }
            setOtpCooldownSeconds(resData.cooldownSeconds || 60);
            return { success: true };
        }
        catch (err) {
            return {
                success: false,
                error: `Failed to resend code: ${err.message || 'Network error.'}`
            };
        }
    };
    const cancelOtp = () => {
        setIsOtpMode(false);
        setPendingAuthData(null);
    };
    const signInWithGoogle = async () => { throw new Error('Google SSO is not configured. Use Email OTP sign-in.'); };
    const signInWithCredentials = async (_name, email) => {
        const result = await initiateSignInWithOtp(email);
        if (!result.success) throw new Error(result.error || 'Email OTP could not be started.');
    };
    const signOut = () => {
        const token = sessionToken;
        setUser(null);
        setSessionToken(null);
        localStorage.removeItem('casex_auth_user');
        localStorage.removeItem('casex_session_token');
        if (token) fetch('/api/auth/logout', { method: 'POST', headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
    };
    const updateProfile = useCallback(async (updates) => {
        const allowed = Object.fromEntries(Object.entries(updates).filter(([key]) => ['name', 'badgeNumber', 'department'].includes(key)));
        if (!sessionToken) return { success: false, error: 'Sign in with Email OTP before updating your profile.' };
        try {
            const databaseResponse = await fetch('/api/data/users/me', { method: 'PATCH', headers: { Authorization: `Bearer ${sessionToken}`, 'Content-Type': 'application/json' }, body: JSON.stringify(allowed) });
            const databaseResult = await databaseResponse.json().catch(() => ({}));
            if (!databaseResponse.ok || !databaseResult.success) return { success: false, error: databaseResult.error?.message || databaseResult.error || 'Profile was not saved to MySQL.' };
            const sessionResponse = await fetch('/api/auth/session', { method: 'PATCH', headers: { Authorization: `Bearer ${sessionToken}`, 'Content-Type': 'application/json' }, body: JSON.stringify(allowed) });
            const sessionResult = await sessionResponse.json().catch(() => ({}));
            if (!sessionResponse.ok || !sessionResult.user) return { success: false, error: 'Profile was saved to MySQL, but this session could not refresh. Sign in again to load the saved profile.' };
            setUser(sessionResult.user);
            return { success: true, user: sessionResult.user };
        } catch (error) {
            return { success: false, error: error.message || 'Could not save profile to MySQL.' };
        }
    }, [sessionToken]);
    return (_jsx(AuthContext.Provider, { value: {
            user,
            sessionToken,
            isAuthenticated: !!(user && sessionToken),
            isSessionLoading,
            isAuthModalOpen,
            activeAuthTab,
            setActiveAuthTab,
            openAuthModal,
            closeAuthModal,
            pendingCaseId,
            setPendingCaseId,
            targetRedirectRoute,
            setTargetRedirectRoute,
            pendingAuthData,
            isOtpMode,
            otpRecipientEmail,
            otpCooldownSeconds,
            serverEmailConfigured,
            checkEmailConfig,
            signInWithEmailPassword,
            initiateSignUp,
            initiateSignInWithOtp,
            verifyOtp,
            resendOtp,
            cancelOtp,
            signInWithGoogle,
            signInWithCredentials,
            updateProfile,
            signOut
        }, children: children }));
};
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
