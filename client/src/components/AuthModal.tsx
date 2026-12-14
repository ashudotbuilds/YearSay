import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (email: string, password: string) => Promise<void> | void;
  onRegister: (name: string, email: string, password: string) => Promise<void> | void;
  error?: string | null;
}

type AuthTab = 'signin' | 'register';

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLogin,
  onRegister,
  error: externalError = null,
}) => {
  const [tab, setTab] = useState<AuthTab>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setLocalError(null);
    }
  }, [isOpen, tab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setLocalError('Email and password are required.');
      return;
    }

    if (tab === 'register' && !name.trim()) {
      setLocalError('Name is required.');
      return;
    }

    setSubmitting(true);
    try {
      if (tab === 'signin') {
        await onLogin(trimmedEmail, password);
      } else {
        await onRegister(name.trim(), trimmedEmail, password);
      }
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = localError || externalError;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="auth-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70 backdrop-blur-sm p-4"
        >
          <motion.div
            key="auth-modal-panel"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm sketch-radius-lg border border-[var(--ink-primary)]/40 bg-[var(--bg-elevated)] p-6 text-[var(--ink-primary)] sketch-shadow"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-hand text-lg font-semibold text-[var(--ink-primary)]">
                {tab === 'signin' ? 'Welcome back' : 'Create account'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="sketch-radius-0 p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-1 sketch-radius-1 border border-[var(--rule-strong)] bg-[var(--bg-surface)] p-1">
              <button
                type="button"
                onClick={() => setTab('signin')}
                className={`sketch-radius-0 py-1.5 font-hand text-xs font-medium transition-colors ${
                  tab === 'signin'
                    ? 'bg-[var(--bg-elevated)] text-[var(--ink-primary)] sketch-shadow-sm'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => setTab('register')}
                className={`sketch-radius-0 py-1.5 font-hand text-xs font-medium transition-colors ${
                  tab === 'register'
                    ? 'bg-[var(--bg-elevated)] text-[var(--ink-primary)] sketch-shadow-sm'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Create account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              {tab === 'register' && (
                <div>
                  <label htmlFor="auth-name" className="mb-1 block font-hand text-xs font-medium text-[var(--ink-secondary)]">
                    Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    disabled={submitting}
                    className="w-full sketch-radius-0 border border-[var(--rule-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder-[var(--ink-muted)] outline-none transition-colors focus:border-[var(--ink-primary)]/60"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="mb-1 block font-hand text-xs font-medium text-[var(--ink-secondary)]">
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled={submitting}
                  className="w-full sketch-radius-0 border border-[var(--rule-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder-[var(--ink-muted)] outline-none transition-colors focus:border-[var(--ink-primary)]/60"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="mb-1 block font-hand text-xs font-medium text-[var(--ink-secondary)]">
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={submitting}
                  className="w-full sketch-radius-0 border border-[var(--rule-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder-[var(--ink-muted)] outline-none transition-colors focus:border-[var(--ink-primary)]/60"
                />
              </div>

              {displayError && (
                <p className="sketch-radius-0 border border-[#C4455C]/50 bg-[#FADCE0] px-3 py-2 text-xs text-[#8A293B] dark:border-[#F59CA9]/45 dark:bg-[#EB7C8D]/16 dark:text-[#F59CA9]">
                  {displayError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full sketch-radius-1 border border-[var(--ink-primary)]/40 bg-[var(--ink-primary)] px-4 py-2.5 font-hand text-sm font-medium text-[var(--bg-elevated)] sketch-shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? tab === 'signin'
                    ? 'Signing in...'
                    : 'Creating account...'
                  : tab === 'signin'
                  ? 'Sign in'
                  : 'Create account'}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AuthModal;
