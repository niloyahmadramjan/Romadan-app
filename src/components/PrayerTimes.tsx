import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useApp } from '@/context/AppContext';
import { getTodayPrayerTimes, DayPrayerData, formatTime } from '@/lib/api';
import { cn } from '@/lib/utils';

interface PrayerInfo {
  name: string;
  bangla: string;
  key: keyof DayPrayerData['timings'];
}

const prayers: PrayerInfo[] = [
  { name: 'Fajr', bangla: 'ফজর', key: 'Fajr' },
  { name: 'Dhuhr', bangla: 'যোহর', key: 'Dhuhr' },
  { name: 'Asr', bangla: 'আসর', key: 'Asr' },
  { name: 'Maghrib', bangla: 'মাগরিব', key: 'Maghrib' },
  { name: 'Isha', bangla: 'এশা', key: 'Isha' },
];

export function PrayerTimes() {
  const { location } = useApp();
  const [todayData, setTodayData] = useState<DayPrayerData | null>(null);
  const [currentPrayer, setCurrentPrayer] = useState<string>('');

  useEffect(() => {
    if (location) {
      getTodayPrayerTimes(location.latitude, location.longitude).then(setTodayData);
    }
  }, [location]);

  useEffect(() => {
    if (!todayData) return;

    const findCurrentPrayer = () => {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      for (let i = prayers.length - 1; i >= 0; i--) {
        const timeStr = todayData.timings[prayers[i].key].split(' ')[0];
        const [hours, minutes] = timeStr.split(':').map(Number);
        const prayerMinutes = hours * 60 + minutes;

        if (currentMinutes >= prayerMinutes) {
          setCurrentPrayer(prayers[i].name);
          return;
        }
      }
      setCurrentPrayer('Isha'); // Before Fajr
    };

    findCurrentPrayer();
    const interval = setInterval(findCurrentPrayer, 60000);
    return () => clearInterval(interval);
  }, [todayData]);

  if (!todayData) {
    return (
      <Card className="animate-pulse">
        <CardContent className="p-6">
          <div className="h-48 bg-muted rounded" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-xl">আজকের নামাজের সময়</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="space-y-2">
          {prayers.map((prayer) => {
            const isActive = currentPrayer === prayer.name;
            return (
              <div
                key={prayer.name}
                className={cn(
                  'flex items-center justify-between p-3 rounded-lg transition-all',
                  isActive
                    ? 'bg-accent text-accent-foreground shadow-md'
                    : 'bg-secondary/50 hover:bg-secondary'
                )}
              >
                <span className={cn('font-medium', isActive && 'font-bold')}>
                  {prayer.bangla}
                </span>
                <span className={cn('font-semibold', isActive && 'font-bold')}>
                  {formatTime(todayData.timings[prayer.key])}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
