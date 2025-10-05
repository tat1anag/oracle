import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import { Calendar, Clock, MapPin } from 'lucide-react';

interface BirthDetailsScreenProps {
  onContinue: (birthDate: string, birthTime: string, birthLocation: string) => void;
}

export function BirthDetailsScreen({ onContinue }: BirthDetailsScreenProps) {
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [birthLocation, setBirthLocation] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onContinue(birthDate, birthTime, birthLocation);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-indigo-900/20">
      <div className="w-full max-w-md">
        <Card className="p-8">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm text-muted-foreground">Step 1 of 3</div>
              <div className="h-2 w-24 bg-muted rounded-full overflow-hidden">
                <div className="h-full w-1/3 bg-indigo-600"></div>
              </div>
            </div>
            <h2 className="mb-2">Birth Details</h2>
            <p className="text-muted-foreground">
              We'll use this to calculate your Human Design chart and astrological profile
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="birthDate" className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4" />
                Birth Date
              </label>
              <Input
                id="birthDate"
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="birthTime" className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4" />
                Birth Time
              </label>
              <Input
                id="birthTime"
                type="time"
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                required
              />
              <p className="text-sm text-muted-foreground mt-1">
                Be as accurate as possible for best results
              </p>
            </div>

            <div>
              <label htmlFor="birthLocation" className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4" />
                Birth Location
              </label>
              <Input
                id="birthLocation"
                type="text"
                value={birthLocation}
                onChange={(e) => setBirthLocation(e.target.value)}
                placeholder="City, Country"
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full h-12"
            >
              Continue
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
