import React, { useState } from 'react';
import { ArrowLeft } from '@phosphor-icons/react';
import type { SafeUser } from '../types';
import { api, setAuthToken } from '../api';
import { Button, EstateFlowMark, inputClass, labelClass, PropertyImage } from './ui';

interface AuthViewProps {
  initialMode: 'login' | 'register';
  onBack: () => void;
  onAuthenticated: (user: SafeUser) => void;
  onLaunchDemo: () => void;
  demoLoading: boolean;
}

export function AuthView({
  initialMode,
  onBack,
  onAuthenticated,
  onLaunchDemo,
  demoLoading,
}: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'Owner' | 'Property Manager' | 'Operations Lead'>('Property Manager');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < (mode === 'register' ? 8 : 1)) {
      setError(mode === 'register' ? 'Choose a password with at least 8 characters.' : 'Enter your password.');
      return;
    }
    if (mode === 'register' && name.trim().length < 2) {
      setError('Enter your full name.');
      return;
    }

    setSubmitting(true);
    try {
      const result =
        mode === 'register'
          ? await api.register({ name: name.trim(), email: email.trim(), password, company: company.trim(), role })
          : await api.login({ email: email.trim(), password });
      setAuthToken(result.token);
      onAuthenticated(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      {/* Left Architectural Panel */}
      <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden border-r border-[var(--border-primary)] bg-[var(--surface-primary)]">
        <PropertyImage
          src="/src/assets/images/property_alder_commons_1798433304001.jpg"
          alt="Alder Row Commons streetfront building with copper framed windows"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-12 text-[#faf8f4]">
          <p className="heading-3 max-w-[440px]">
            Every property
            <br />
            One clear view
          </p>
          <p className="body-6 mt-4 max-w-[420px] text-[#ede5d8]">
            Local JSON storage with scrypt password protection, linked lease occupancy, simulated rent ledgers, and printable portfolio reports.
          </p>
        </div>
      </div>

      {/* Right Auth Form */}
      <div className="lg:col-span-6 flex flex-col justify-between p-6 md:p-12">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 title-4 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Back to overview</span>
          </button>
          <EstateFlowMark compact />
        </div>

        <div className="w-full max-w-[420px] mx-auto my-12">
          <h1 className="heading-4 text-[var(--text-primary)]">
            {mode === 'login' ? 'Sign in to EstateFlow' : 'Create your operator account'}
          </h1>
          <p className="body-6 text-[var(--text-secondary)] mt-2">
            {mode === 'login'
              ? 'Access your properties, units, leases, and maintenance records.'
              : 'Set up a local account protected with salted scrypt password hashing.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
            {mode === 'register' && (
              <>
                <div>
                  <label htmlFor="auth-name" className={labelClass}>
                    Full name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Claire Takahashi"
                    className={inputClass}
                    required
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="auth-company" className={labelClass}>
                      Organization
                    </label>
                    <input
                      id="auth-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Westover Holdings"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="auth-role" className={labelClass}>
                      Role
                    </label>
                    <select
                      id="auth-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value as typeof role)}
                      className={inputClass}
                    >
                      <option value="Property Manager">Property Manager</option>
                      <option value="Owner">Owner</option>
                      <option value="Operations Lead">Operations Lead</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className={labelClass}>
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className={inputClass}
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label htmlFor="auth-password" className={labelClass}>
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'}
                className={inputClass}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                required
              />
            </div>

            {error && (
              <p role="alert" className="rounded-[var(--radius-8)] bg-[var(--surface-error-subtle)] px-3 py-2 body-6 text-[var(--text-error)]">
                {error}
              </p>
            )}

            <Button type="submit" variant="primary" size="md" className="w-full" disabled={submitting}>
              {submitting
                ? mode === 'login'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'login'
                ? 'Sign in'
                : 'Create account'}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-[var(--border-primary)] space-y-3">
            <Button
              type="button"
              variant="secondary"
              size="md"
              className="w-full"
              onClick={onLaunchDemo}
              disabled={demoLoading}
            >
              {demoLoading ? 'Opening demo workspace...' : 'Explore demo workspace instead'}
            </Button>
            <p className="caption-2 text-center text-[var(--text-secondary)]">
              {mode === 'login' ? 'Need a local account?' : 'Already registered?'}{' '}
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'login' ? 'register' : 'login');
                  setError(null);
                }}
                className="text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--text-olive)] cursor-pointer"
              >
                {mode === 'login' ? 'Create account' : 'Sign in'}
              </button>
            </p>
          </div>
        </div>

        <p className="caption-5 text-[var(--text-tertiary)] text-center">
          EstateFlow local portfolio demonstration · Simulated rent entries only.
        </p>
      </div>
    </div>
  );
}
