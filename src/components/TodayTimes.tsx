import { useEffect, useState } from 'react';
import { Moon, Sun, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useApp } from '@/context/AppContext';
import { getTodayPrayerTimes, DayPrayerData, formatTime, toBanglaNumber } from '@/lib/api';

export function TodayTimes() {
  const { location } = useApp();
  const [todayData, setTodayData] = useState<DayPrayerData | null>(null);
  const [countdown, setCountdown] = useState<string>('');
  const [nextEvent, setNextEvent] = useState<'sehri' | 'iftar'>('iftar');

  useEffect(() => {
    if (location) {
      getTodayPrayerTimes(location.latitude, location.longitude).then(setTodayData);
    }
  }, [location]);

  useEffect(() => {
    if (!todayData) return;

    const updateCountdown = () => {
      const now = new Date();
      const today = now.toISOString().split('T')[0];

      // Parse Imsak (Sehri) and Maghrib (Iftar) times
      const imsakTime = todayData.timings.Imsak.split(' ')[0];
      const maghribTime = todayData.timings.Maghrib.split(' ')[0];

      const [imsakHours, imsakMinutes] = imsakTime.split(':').map(Number);
      const [maghribHours, maghribMinutes] = maghribTime.split(':').map(Number);

      const imsakDate = new Date(today);
      imsakDate.setHours(imsakHours, imsakMinutes, 0);

      const maghribDate = new Date(today);
      maghribDate.setHours(maghribHours, maghribMinutes, 0);

      let targetDate: Date;
      let eventType: 'sehri' | 'iftar';

      if (now < imsakDate) {
        // Before Sehri
        targetDate = imsakDate;
        eventType = 'sehri';
      } else if (now < maghribDate) {
        // After Sehri, before Iftar
        targetDate = maghribDate;
        eventType = 'iftar';
      } else {
        // After Iftar - show tomorrow's Sehri
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(imsakHours, imsakMinutes, 0);
        targetDate = tomorrow;
        eventType = 'sehri';
      }

      setNextEvent(eventType);

      const diff = targetDate.getTime() - now.getTime();
      if (diff <= 0) {
        setCountdown('এখনই!');
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setCountdown(
        `${toBanglaNumber(hours.toString().padStart(2, '0'))}:${toBanglaNumber(
          minutes.toString().padStart(2, '0')
        )}:${toBanglaNumber(seconds.toString().padStart(2, '0'))}`
      );
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [todayData]);

  if (!todayData) {
    return (
      <Card className="animate-pulse">
        <CardContent className="p-6">
          <div className="h-32 bg-muted rounded" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Countdown Card */}
      <Card className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground overflow-hidden">
        <CardContent className="p-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Clock className="h-5 w-5" />
            <span className="text-sm opacity-90">
              {nextEvent === 'sehri' ? 'সেহরি শেষ হতে বাকি' : 'ইফতার হতে বাকি'}
            </span>
          </div>
          <div className="text-5xl font-bold tracking-wider animate-pulse-glow">
            {countdown}
          </div>
        </CardContent>
      </Card>

      {/* Today's Times */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="border-2 border-accent/30 bg-card">
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Moon className="h-5 w-5 text-accent" />
              <span className="text-muted-foreground">সেহরি শেষ</span>
            </div>
            <div className="text-2xl font-bold text-foreground">
              {formatTime(todayData.timings.Imsak)}
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-accent/30 bg-card">
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Sun className="h-5 w-5 text-accent" />
              <span className="text-muted-foreground">ইফতার</span>
            </div>
            <div className="text-2xl font-bold text-foreground">
              {formatTime(todayData.timings.Maghrib)}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
