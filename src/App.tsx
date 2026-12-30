import { useEffect, useState } from 'react';
import type { SafeUser } from './types';
import { api, type PublicShowcase, setAuthToken } from './api';
import { AuthView } from './components/AuthView';
import { LandingPage } from './components/LandingPage';
import { WorkspaceShell } from './components/WorkspaceShell';

export default function App() {
  const [dark, setDark] = useState(false);
  const [view, setView] = useState<'landing' | 'auth' | 'workspace'>('landing');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [user, setUser] = useState<SafeUser | null>(null);
  const [showcase, setShowcase] = useState<PublicShowcase | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);

  // Sync Tailwind v4 dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  // Fetch public portfolio preview stats for landing page
  useEffect(() => {
    api.getPublicShowcase().then(setShowcase).catch(() => setShowcase(null));
  }, []);

  const handleLaunchDemo = async () => {
    setDemoLoading(true);
    try {
      const res = await api.startDemo();
      setAuthToken(res.token);
      setUser(res.user);
      setView('workspace');
    } catch {
      setView('auth');
    } finally {
      setDemoLoading(false);
    }
  };

  if (view === 'workspace' && user) {
    return (
      <WorkspaceShell
        user={user}
        dark={dark}
        onToggleTheme={() => setDark((d) => !d)}
        onUserUpdate={(nextUser) => setUser(nextUser)}
        onSignOut={() => {
          setUser(null);
          setView('landing');
        }}
      />
    );
  }

  if (view === 'auth') {
    return (
      <AuthView
        initialMode={authMode}
        onBack={() => setView('landing')}
        onAuthenticated={(authedUser) => {
          setUser(authedUser);
          setView('workspace');
        }}
        onLaunchDemo={handleLaunchDemo}
        demoLoading={demoLoading}
      />
    );
  }

  return (
    <LandingPage
      showcase={showcase}
      dark={dark}
      onToggleTheme={() => setDark((d) => !d)}
      onOpenAuth={(mode) => {
        setAuthMode(mode);
        setView('auth');
      }}
      onLaunchDemo={handleLaunchDemo}
      demoLoading={demoLoading}
    />
  );
}
