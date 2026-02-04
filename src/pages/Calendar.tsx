import { useEffect, useState, useRef } from 'react';
import { Download, Calendar as CalendarIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { WeatherBar } from '@/components/WeatherBar';
import { BottomNav } from '@/components/BottomNav';
import { LocationModal } from '@/components/LocationModal';
import { useApp } from '@/context/AppContext';
import { getPrayerTimesForMonth, DayPrayerData, banglaDays, toBanglaNumber, formatTime } from '@/lib/api';
import { generateRamadanPDF } from '@/lib/generatePDF';
import { cn } from '@/lib/utils';

export default function CalendarPage() {
  const { location } = useApp();
  const [monthData, setMonthData] = useState<DayPrayerData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const todayRef = useRef<HTMLTableRowElement>(null);

  const today = new Date();
  const currentMonth = today.getMonth() + 1;
  const currentYear = today.getFullYear();
  const todayDate = today.getDate();

  useEffect(() => {
    if (location) {
      setIsLoading(true);
      getPrayerTimesForMonth(location.latitude, location.longitude, currentMonth, currentYear)
        .then(setMonthData)
        .finally(() => setIsLoading(false));
    }
  }, [location, currentMonth, currentYear]);

  useEffect(() => {
    if (todayRef.current) {
      todayRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [monthData]);

  const handleDownloadPDF = () => {
    if (monthData.length > 0 && location) {
      const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      generateRamadanPDF(monthData, location.city, monthNames[currentMonth - 1], String(currentYear));
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <WeatherBar />
      <LocationModal />

      <main className="container py-6 space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <CalendarIcon className="h-6 w-6 text-accent" />
              মাসিক সময়সূচি
            </h1>
            <p className="text-muted-foreground text-sm">
              {toBanglaNumber(currentMonth)}/{toBanglaNumber(currentYear)}
            </p>
          </div>

          <Button
            onClick={handleDownloadPDF}
            disabled={monthData.length === 0}
            className="gap-2"
          >
            <Download className="h-4 w-4" />
            পিডিএফ ডাউনলোড
          </Button>
        </header>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">সেহরি ও ইফতারের সময়সূচি</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-6 text-center">
                <p className="text-muted-foreground animate-pulse">লোড হচ্ছে...</p>
              </div>
            ) : monthData.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-muted-foreground">তথ্য পাওয়া যায়নি</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-primary/10">
                      <TableHead className="font-bold">তারিখ</TableHead>
                      <TableHead className="font-bold">দিন</TableHead>
                      <TableHead className="font-bold">সেহরি</TableHead>
                      <TableHead className="font-bold">ইফতার</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {monthData.map((day) => {
                      const dayNum = parseInt(day.date.gregorian.day);
                      const isToday = dayNum === todayDate;

                      return (
                        <TableRow
                          key={day.date.gregorian.date}
                          ref={isToday ? todayRef : null}
                          className={cn(
                            isToday && 'bg-accent/20 font-semibold'
                          )}
                        >
                          <TableCell>
                            {toBanglaNumber(day.date.gregorian.day)}
                          </TableCell>
                          <TableCell>
                            {banglaDays[day.date.gregorian.weekday.en] || day.date.gregorian.weekday.en}
                          </TableCell>
                          <TableCell>{formatTime(day.timings.Imsak)}</TableCell>
                          <TableCell>{formatTime(day.timings.Maghrib)}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <BottomNav />
    </div>
  );
}
