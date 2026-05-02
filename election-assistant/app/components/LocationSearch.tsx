import React, { useEffect, useRef, useState } from 'react';
import { setOptions, importLibrary } from '@googlemaps/js-api-loader';
import { auth } from '@/app/lib/firebase';

interface LocationSearchProps {
  onSearch: (query: string, location?: { lat: number, lng: number }) => void;
  onGetLocation: () => void;
  isLoading?: boolean;
}

export const LocationSearch: React.FC<LocationSearchProps> = ({ onSearch, onGetLocation, isLoading }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setOptions({
      key: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''
    });

    importLibrary('places').then(function(placesLibrary) {
      setIsLoaded(true);
      if (!inputRef.current) return;

      const places = placesLibrary as google.maps.PlacesLibrary;

      autocompleteRef.current = new places.Autocomplete(inputRef.current, {
        fields: ['formatted_address', 'geometry', 'name'],
        types: ['geocode', 'establishment']
      });

      if (autocompleteRef.current) {
        autocompleteRef.current.addListener('place_changed', () => {
          if (autocompleteRef.current) {
            const place = autocompleteRef.current.getPlace();

            if (place.geometry && place.geometry.location) {
              const lat = place.geometry.location.lat();
              const lng = place.geometry.location.lng();
              onSearch(place.formatted_address || place.name || "", { lat, lng });
            }
          }
        });
      }
    }).catch((e: Error) => console.error("Maps load error", e));
  }, [onSearch]);

  const handleGetLocationWithGeocoding = async () => {
    if (!isLoaded) return;
    
    // Call the parent's loading state trigger
    onGetLocation();
    
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          try {
            const token = auth.currentUser ? await auth.currentUser.getIdToken() : null;
            // Use server-side proxy — key never exposed to client
            const res = await fetch("/api/geocode", {
              method: "POST",
              headers: { 
                "Content-Type": "application/json",
                ...(token ? { 'Authorization': `Bearer ${token}` } : {})
              },
              body: JSON.stringify({ lat, lng }),
            });

            if (res.ok) {
              const data = await res.json();
              const address = data.address || `${lat}, ${lng}`;
              if (inputRef.current) inputRef.current.value = address;
              onSearch(address, { lat, lng });
            } else {
              // Graceful fallback: use raw coordinates
              onSearch(`${lat}, ${lng}`, { lat, lng });
            }
          } catch (e) {
            console.error("Geocoding error", e);
            onSearch(`${lat}, ${lng}`, { lat, lng });
          }
        },
        (error) => {
          console.error("Error getting location", error);
        }
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input 
          ref={inputRef}
          type="text" 
          placeholder="Enter your address or area" 
          aria-label="Search for polling booths by address or area"
          className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all duration-300"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              onSearch(e.currentTarget.value);
            }
          }}
        />
      </div>
      
      <div className="flex gap-2">
        <button 
          onClick={() => onSearch(inputRef.current?.value || "")}
          className="flex-1 bg-blue-600 text-white rounded-xl py-3 text-sm font-bold shadow-lg shadow-blue-600/20 hover:bg-blue-700 hover:-translate-y-0.5 transition-all active:scale-[0.98]"
        >
          Search Booths
        </button>
        <button 
          onClick={handleGetLocationWithGeocoding}
          disabled={isLoading}
          aria-label="Use current location"
          aria-busy={isLoading}
          className="p-3 bg-white border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50 hover:text-blue-600 transition-all shadow-sm active:scale-[0.98] disabled:opacity-50"
          title="Use current location"
        >
          {isLoading ? (
            <svg className="animate-spin h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
};
