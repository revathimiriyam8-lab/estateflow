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
