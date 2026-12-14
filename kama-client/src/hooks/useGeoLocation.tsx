import { useCallback, useState } from 'react';

interface Location {
  lat: number;
  long: number;
  accuracy: number;
}

interface UseGeoLocationReturn {
  location: Location | null;
  loading: boolean;
  error: string | null;
  geoLocation: () => void;
}

export const useGeoLocation = ():UseGeoLocationReturn => {
  const [location, setLocation] = useState<Location | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const geoLocation = useCallback((): void => {
    setError(null);
    setLocation(null);

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position: GeolocationPosition): void => {
        setLocation({
          lat: position.coords.latitude,
          long: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });

        setLoading(false);
      },
      (error: GeolocationPositionError): void => {
        const message: Record<number, string> = {
          1: 'Location permission denied.',
          2: 'Location is unavailable.',
          3: 'Location request timed out.',
        };

        setError(message[error.code] ?? error.message);
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    );
  }, []);

  return {
    location,
    loading,
    error,
    geoLocation
  }
};
