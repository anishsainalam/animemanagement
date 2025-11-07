import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface CharactersPageProps {
  accessToken: string;
  onNext: () => void;
}

export function CharactersPage({ accessToken, onNext }: CharactersPageProps) {
  const [characterName, setCharacterName] = useState('');
  const [animeName, setAnimeName] = useState('');
  const [favoritedBy, setFavoritedBy] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-eeebad03/characters`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            character_name: characterName,
            anime_name: animeName,
            favorited_by: favoritedBy,
            description,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to save character info');
        setLoading(false);
        return;
      }

      setSuccess('Character information saved successfully!');
      setCharacterName('');
      setAnimeName('');
      setFavoritedBy('');
      setDescription('');
    } catch (err) {
      console.error('Error saving character info:', err);
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Character Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="characterName">Character Name</Label>
              <Input
                id="characterName"
                value={characterName}
                onChange={(e) => setCharacterName(e.target.value)}
                required
                placeholder="Enter character name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="animeName">Anime Name</Label>
              <Input
                id="animeName"
                value={animeName}
                onChange={(e) => setAnimeName(e.target.value)}
                required
                placeholder="Enter anime name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="favoritedBy">Favorited By (Number of Users)</Label>
              <Input
                id="favoritedBy"
                type="number"
                value={favoritedBy}
                onChange={(e) => setFavoritedBy(e.target.value)}
                required
                placeholder="0"
                min="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                placeholder="Enter character description"
                rows={4}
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

            <div className="flex gap-2">
              <Button type="submit" disabled={loading}>
                {loading ? 'Saving...' : 'Save Character Info'}
              </Button>
              <Button type="button" variant="outline" onClick={onNext}>
                Next Page
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
