import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface MembershipPageProps {
  accessToken: string;
}

interface Membership {
  username: string;
  club_name: string;
  join_date: string;
}

export function MembershipPage({ accessToken }: MembershipPageProps) {
  const [username, setUsername] = useState('');
  const [clubName, setClubName] = useState('');
  const [joinDate, setJoinDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [loadingMemberships, setLoadingMemberships] = useState(false);

  useEffect(() => {
    fetchMemberships();
  }, []);

  const fetchMemberships = async () => {
    setLoadingMemberships(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-eeebad03/memberships`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();
      if (response.ok && data.memberships) {
        setMemberships(data.memberships);
      }
    } catch (err) {
      console.error('Error fetching memberships:', err);
    } finally {
      setLoadingMemberships(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-eeebad03/memberships`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            username,
            club_name: clubName,
            join_date: joinDate,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to save membership');
        setLoading(false);
        return;
      }

      setSuccess('Membership saved successfully!');
      setUsername('');
      setClubName('');
      setJoinDate(new Date().toISOString().split('T')[0]);
      fetchMemberships();
    } catch (err) {
      console.error('Error saving membership:', err);
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Membership Section</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Add New Membership */}
            <div className="space-y-4">
              <h3 className="text-lg">Add Membership</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    placeholder="Enter username"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clubName">Club Name</Label>
                  <Input
                    id="clubName"
                    value={clubName}
                    onChange={(e) => setClubName(e.target.value)}
                    required
                    placeholder="Enter club name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="joinDate">Join Date</Label>
                  <Input
                    id="joinDate"
                    type="date"
                    value={joinDate}
                    onChange={(e) => setJoinDate(e.target.value)}
                    required
                  />
                </div>

                {error && (
                  <div className="text-red-500 text-sm bg-red-50 p-3 rounded">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="text-green-600 text-sm bg-green-50 p-3 rounded">
                    {success}
                  </div>
                )}

                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? 'Saving...' : 'Add Membership'}
                </Button>
              </form>
            </div>

            {/* Timeline View */}
            <div className="space-y-4">
              <h3 className="text-lg">Membership Timeline</h3>
              <ScrollArea className="h-[500px] border rounded-lg p-4">
                {loadingMemberships ? (
                  <p className="text-center text-gray-500">Loading memberships...</p>
                ) : memberships.length === 0 ? (
                  <p className="text-center text-gray-500">No memberships yet</p>
                ) : (
                  <div className="relative">
                    {/* Timeline line */}
                    <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-blue-200"></div>
                    
                    <div className="space-y-6">
                      {memberships.map((membership, index) => (
                        <div key={index} className="relative pl-12">
                          {/* Timeline dot */}
                          <div className="absolute left-2.5 top-2 w-3 h-3 bg-blue-500 rounded-full border-2 border-white"></div>
                          
                          <div className="bg-white border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                            <div className="space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="text-blue-600">{membership.username}</span>
                                <span className="text-xs text-gray-500">{membership.join_date}</span>
                              </div>
                              <p className="text-sm text-gray-700">joined</p>
                              <p>{membership.club_name}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </ScrollArea>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
