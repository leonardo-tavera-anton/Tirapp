import { useEffect, useState } from 'react';
import { supabase } from './services/supabase';
import { useAuthStore } from './store/useAuthStore';
import { AuthPage } from './pages/AuthPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DiscoverPage } from './pages/DiscoverPage';
import { MatchesPage } from './pages/MatchesPage';
import { ProfilePage } from './pages/ProfilePage';
import { Navbar, type TabRoute } from './components/Navbar';

export function App() {
  const { user, profile, loading, setUser, fetchProfile } = useAuthStore();
  const [activeTab, setActiveTab] = useState<TabRoute>('discover');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const currentUser = data.session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        fetchProfile(currentUser.id);
      } else {
        useAuthStore.setState({ loading: false });
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        fetchProfile(currentUser.id);
      } else {
        useAuthStore.setState({ profile: null, loading: false });
      }
    });

    return () => subscription.unsubscribe();
  }, [setUser, fetchProfile]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-400 flex items-center justify-center text-sm">
        Cargando Tirapp...
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  if (!profile) {
    return <OnboardingPage />;
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {activeTab === 'discover' && (
        <DiscoverPage onOpenMatches={() => setActiveTab('matches')} />
      )}
      {activeTab === 'matches' && <MatchesPage />}
      {activeTab === 'profile' && <ProfilePage />}

      <Navbar activeTab={activeTab} onChangeTab={setActiveTab} />
    </div>
  );
}

export default App;