import { Moon, Sun, MapPin, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { WeatherBar } from '@/components/WeatherBar';
import { BottomNav } from '@/components/BottomNav';
import { LocationModal } from '@/components/LocationModal';
import { useApp } from '@/context/AppContext';

export default function SettingsPage() {
  const { location, isDarkMode, toggleDarkMode, setIsLocationModalOpen } = useApp();

  return (
    <div className="min-h-screen bg-background pb-20">
      <WeatherBar />
      <LocationModal />

      <main className="container py-6 space-y-6">
        <header>
          <h1 className="text-2xl font-bold text-foreground">সেটিংস</h1>
          <p className="text-muted-foreground text-sm">অ্যাপ কাস্টমাইজ করুন</p>
        </header>

        {/* Location Settings */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="h-5 w-5 text-accent" />
              লোকেশন
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{location?.city || 'সেট করা হয়নি'}</p>
                <p className="text-sm text-muted-foreground">
                  {location?.country || 'লোকেশন নির্বাচন করুন'}
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => setIsLocationModalOpen(true)}
              >
                পরিবর্তন করুন
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Theme Settings */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              {isDarkMode ? (
                <Moon className="h-5 w-5 text-accent" />
              ) : (
                <Sun className="h-5 w-5 text-accent" />
              )}
              থিম
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">ডার্ক মোড</p>
                <p className="text-sm text-muted-foreground">
                  সেহরির সময় চোখের আরাম
                </p>
              </div>
              <Switch
                checked={isDarkMode}
                onCheckedChange={toggleDarkMode}
              />
            </div>
          </CardContent>
        </Card>

        {/* About */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Info className="h-5 w-5 text-accent" />
              সম্পর্কে
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              রমজান সময়সূচি অ্যাপটি মুসলিম উম্মাহর জন্য সেহরি, ইফতার ও নামাজের সময় জানার সহজ উপায়।
            </p>
            <div className="text-xs text-muted-foreground space-y-1">
              <p>• নামাজের সময়: Aladhan API</p>
              <p>• আবহাওয়া: OpenWeatherMap</p>
              <p>• সংস্করণ: ১.০.০</p>
            </div>
          </CardContent>
        </Card>
      </main>

      <BottomNav />
    </div>
  );
}
