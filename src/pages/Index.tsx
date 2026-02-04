import { WeatherBar } from '@/components/WeatherBar';
import { TodayTimes } from '@/components/TodayTimes';
import { PrayerTimes } from '@/components/PrayerTimes';
import { BottomNav } from '@/components/BottomNav';
import { LocationModal } from '@/components/LocationModal';
import { useApp } from '@/context/AppContext';
import { Moon } from 'lucide-react';

export default function Index() {
  const { location, isLoading } = useApp();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center animate-pulse">
          <Moon className="h-16 w-16 mx-auto text-accent mb-4" />
          <p className="text-xl text-muted-foreground">লোড হচ্ছে...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <WeatherBar />
      <LocationModal />

      <main className="container py-6 space-y-6">
        <header className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-foreground flex items-center justify-center gap-3">
            <Moon className="h-8 w-8 text-accent" />
            রমজান সময়সূচি
          </h1>
          <p className="text-muted-foreground">
            আজকের সেহরি, ইফতার ও নামাজের সময়
          </p>
        </header>

        {location ? (
          <>
            <TodayTimes />
            <PrayerTimes />
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              লোকেশন সেট করুন সময়সূচি দেখতে
            </p>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
