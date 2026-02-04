import { useState } from 'react';
import { MapPin, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useApp } from '@/context/AppContext';
import { getLocationByIP, getCityFromCoords } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

export function LocationModal() {
  const { isLocationModalOpen, setIsLocationModalOpen, setLocation } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const requestGeoLocation = async () => {
    setIsLoading(true);
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
        });
      });

      const { latitude, longitude } = position.coords;
      const city = await getCityFromCoords(latitude, longitude);

      setLocation({
        latitude,
        longitude,
        city,
        country: 'বাংলাদেশ',
      });

      toast({
        title: 'লোকেশন পাওয়া গেছে',
        description: `${city} - সেহরি ও ইফতারের সময় লোড হচ্ছে`,
      });

      setIsLocationModalOpen(false);
    } catch (error) {
      console.error('Geolocation error:', error);
      await useIPLocation();
    } finally {
      setIsLoading(false);
    }
  };

  const useIPLocation = async () => {
    setIsLoading(true);
    try {
      const ipLocation = await getLocationByIP();
      setLocation(ipLocation);

      toast({
        title: 'লোকেশন সেট হয়েছে',
        description: `${ipLocation.city} - আইপি ভিত্তিক লোকেশন ব্যবহার করা হচ্ছে`,
      });

      setIsLocationModalOpen(false);
    } catch (error) {
      toast({
        title: 'সমস্যা হয়েছে',
        description: 'লোকেশন পাওয়া যায়নি। পরে আবার চেষ্টা করুন।',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isLocationModalOpen} onOpenChange={setIsLocationModalOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <MapPin className="h-6 w-6 text-accent" />
            লোকেশন অনুমতি দিন
          </DialogTitle>
          <DialogDescription className="text-base pt-2">
            আপনার এলাকার সঠিক সেহরি ও ইফতারের সময় জানতে লোকেশন অনুমতি দিন।
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3 mt-4">
          <Button
            onClick={requestGeoLocation}
            disabled={isLoading}
            className="w-full h-12 text-base"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
            ) : (
              <MapPin className="h-5 w-5 mr-2" />
            )}
            লোকেশন অনুমতি দিন
          </Button>

          <Button
            variant="outline"
            onClick={useIPLocation}
            disabled={isLoading}
            className="w-full h-12 text-base"
          >
            স্বয়ংক্রিয়ভাবে সনাক্ত করুন
          </Button>
        </div>

        <p className="text-sm text-muted-foreground mt-4 text-center">
          আপনার তথ্য সম্পূর্ণ নিরাপদ এবং শুধুমাত্র নামাজের সময় গণনায় ব্যবহৃত হবে।
        </p>
      </DialogContent>
    </Dialog>
  );
}
