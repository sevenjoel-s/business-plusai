import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { WorkspaceShell } from './components/workspace/WorkspaceShell';

function AppRouter() {
  const { user } = useAuth();
  const [view, setView] = useState<'landing' | 'workspace'>('landing');
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  if (view === 'workspace') {
    return (
      <WorkspaceShell
        onBackToHome={() => setView('landing')}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
      />
    );
  }

  return (
    <LandingPage
      onStartBuilding={() => setView('workspace')}
      isDark={isDark}
      onToggleTheme={() => setIsDark((d) => !d)}
      isAuthenticated={Boolean(user)}
      userEmail={user?.email}
    />
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ErrorBoundary>
  );
}
