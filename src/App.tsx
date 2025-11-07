import { useState } from 'react';
import { LoginPage } from './components/LoginPage';
import { UserInfoPage } from './components/UserInfoPage';
import { AnimeInfoPage } from './components/AnimeInfoPage';
import { CharactersPage } from './components/CharactersPage';
import { ReviewPage } from './components/ReviewPage';
import { FanClubPage } from './components/FanClubPage';
import { MembershipPage } from './components/MembershipPage';
import { Button } from './components/ui/button';
import { LogOut, User, Film, Users, Star, Heart, Award } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './utils/supabase/info';

export default function App() {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);

  const handleLogin = (token: string, email: string) => {
    setAccessToken(token);
    setUserEmail(email);
    setCurrentPage(2);
  };

  const handleLogout = async () => {
    const supabase = createClient(
      `https://${projectId}.supabase.co`,
      publicAnonKey
    );
    await supabase.auth.signOut();
    setAccessToken(null);
    setUserEmail('');
    setCurrentPage(1);
  };

  if (!accessToken) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const pages = [
    { num: 2, name: 'User Info', icon: User },
    { num: 3, name: 'Anime Info', icon: Film },
    { num: 4, name: 'Characters', icon: Users },
    { num: 5, name: 'Reviews', icon: Star },
    { num: 6, name: 'Fan Clubs', icon: Heart },
    { num: 7, name: 'Memberships', icon: Award },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl text-purple-600">Anime Management System</h1>
              <p className="text-sm text-gray-600">{userEmail}</p>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-[250px_1fr] gap-6">
          {/* Sidebar Navigation */}
          <aside className="space-y-2">
            <div className="bg-white rounded-lg shadow-sm border p-4 sticky top-24">
              <h2 className="mb-4 text-gray-700">Navigation</h2>
              <nav className="space-y-1">
                {pages.map((page) => {
                  const Icon = page.icon;
                  return (
                    <button
                      key={page.num}
                      onClick={() => setCurrentPage(page.num)}
                      className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                        currentPage === page.num
                          ? 'bg-purple-100 text-purple-700'
                          : 'hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{page.name}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Main Content */}
          <main>
            {currentPage === 2 && (
              <UserInfoPage 
                accessToken={accessToken} 
                onNext={() => setCurrentPage(3)} 
              />
            )}
            {currentPage === 3 && (
              <AnimeInfoPage 
                accessToken={accessToken} 
                onNext={() => setCurrentPage(4)} 
              />
            )}
            {currentPage === 4 && (
              <CharactersPage 
                accessToken={accessToken} 
                onNext={() => setCurrentPage(5)} 
              />
            )}
            {currentPage === 5 && (
              <ReviewPage 
                accessToken={accessToken} 
                onNext={() => setCurrentPage(6)} 
              />
            )}
            {currentPage === 6 && (
              <FanClubPage 
                accessToken={accessToken} 
                onNext={() => setCurrentPage(7)} 
              />
            )}
            {currentPage === 7 && (
              <MembershipPage accessToken={accessToken} />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
