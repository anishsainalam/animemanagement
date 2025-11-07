import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface FanClubPageProps {
  accessToken: string;
  onNext: () => void;
}

interface Club {
  club_name: string;
  description: string;
  created_by: string;
  created_on: string;
}

export function FanClubPage({ accessToken, onNext }: FanClubPageProps) {
  const [clubName, setClubName] = useState('');
  const [description, setDescription] = useState('');
  const [createdBy, setCreatedBy] = useState('');
  const [createdOn, setCreatedOn] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loadingClubs, setLoadingClubs] = useState(false);
  const [selectedClub, setSelectedClub] = useState<string | null>(null);

  useEffect(() => {
    fetchClubs();
  }, []);

  const fetchClubs = async () => {
    setLoadingClubs(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-eeebad03/clubs`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();
      if (response.ok && data.clubs) {
        setClubs(data.clubs);
      }
    } catch (err) {
      console.error('Error fetching clubs:', err);
    } finally {
      setLoadingClubs(false);
    }
  };

  const handleCreateClub = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-eeebad03/clubs`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            club_name: clubName,
            description,
            created_by: createdBy,
            created_on: createdOn,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to create club');
        setLoading(false);
        return;
      }

      setSuccess('Club created successfully!');
      setClubName('');
      setDescription('');
      setCreatedBy('');
      setCreatedOn(new Date().toISOString().split('T')[0]);
      fetchClubs();
    } catch (err) {
      console.error('Error creating club:', err);
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleJoinClub = async (clubName: string) => {
    // This will be handled in the Membership page
    setSelectedClub(clubName);
    alert(`You've selected to join: ${clubName}. Go to the Membership page to complete joining.`);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Fan Club Section</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Left: Join Club */}
            <div className="space-y-4">
              <h3 className="text-lg">Join a Club</h3>
              <ScrollArea className="h-[400px] border rounded-lg p-4">
                {loadingClubs ? (
                  <p className="text-center text-gray-500">Loading clubs...</p>
                ) : clubs.length === 0 ? (
                  <p className="text-center text-gray-500">No clubs available yet</p>
                ) : (
                  <div className="space-y-3">
                    {clubs.map((club, index) => (
                      <div key={index} className="border rounded-lg p-4 space-y-2">
                        <h4>{club.club_name}</h4>
                        <p className="text-sm text-gray-600">{club.description}</p>
                        <div className="text-xs text-gray-500">
                          <p>Created by: {club.created_by}</p>
                          <p>Created on: {club.created_on}</p>
                        </div>
                        <Button 
                          size="sm" 
                          onClick={() => handleJoinClub(club.club_name)}
                          className="w-full"
                        >
                          Join Club
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </div>

            {/* Right: Create Club */}
            <div className="space-y-4">
              <h3 className="text-lg">Create a Club</h3>
              <form onSubmit={handleCreateClub} className="space-y-4">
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
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    placeholder="Describe your club"
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="createdBy">Created By</Label>
                  <Input
                    id="createdBy"
                    value={createdBy}
                    onChange={(e) => setCreatedBy(e.target.value)}
                    required
                    placeholder="Your username"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="createdOn">Created On</Label>
                  <Input
                    id="createdOn"
                    type="date"
                    value={createdOn}
                    onChange={(e) => setCreatedOn(e.target.value)}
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
                  {loading ? 'Creating...' : 'Create Club'}
                </Button>
              </form>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t">
            <Button variant="outline" onClick={onNext} className="w-full">
              Next Page
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
