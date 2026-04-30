"use client";

import React, { useEffect, useRef, useState } from 'react';

interface Booth {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
}

interface MapViewProps {
  booths: Booth[];
  selectedBoothId: string | null;
  onMarkerClick: (id: string) => void;
  center: { lat: number; lng: number };
}

declare global {
  interface Window {
    google: {
      maps: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Map: any;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Marker: any;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        InfoWindow: any;
        Animation: { DROP: number };
        SymbolPath: { CIRCLE: number };
        places: {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          Autocomplete: any;
        };
      };
    };
    initMap: () => void;
  }
}

export const MapView: React.FC<MapViewProps> = ({ booths, selectedBoothId, onMarkerClick, center }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const googleMap = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markers = useRef<{ [key: string]: any }>({});
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const infoWindow = useRef<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadGoogleMaps = () => {
      if (window.google && window.google.maps) {
        setIsLoaded(true);
        return;
      }

      if (document.getElementById('google-maps-script')) return;

      const script = document.createElement('script');
      script.id = 'google-maps-script';
      script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places&loading=async&callback=initMap`;
      
      window.initMap = () => {
        setIsLoaded(true);
      };
      
      document.head.appendChild(script);
    };

    loadGoogleMaps();
  }, []);

  useEffect(() => {
    if (!isLoaded || !mapRef.current) return;

    if (!googleMap.current) {
      googleMap.current = new window.google.maps.Map(mapRef.current, {
        center: center,
        zoom: 12,
        styles: [
          {
            "featureType": "administrative",
            "elementType": "geometry",
            "stylers": [{ "visibility": "off" }]
          },
          {
            "featureType": "poi",
            "stylers": [{ "visibility": "off" }]
          },
          {
            "featureType": "road",
            "elementType": "labels.icon",
            "stylers": [{ "visibility": "off" }]
          },
          {
            "featureType": "transit",
            "stylers": [{ "visibility": "off" }]
          }
        ],
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
      });

      infoWindow.current = new window.google.maps.InfoWindow();
    }
  }, [isLoaded]);

  // Update center when props change
  useEffect(() => {
    if (googleMap.current && center) {
      googleMap.current.panTo(center);
      googleMap.current.setZoom(14);
    }
  }, [center]);

  // Update markers
  useEffect(() => {
    if (!googleMap.current || !isLoaded) return;

    // Clear existing markers
    Object.values(markers.current).forEach(m => m.setMap(null));
    markers.current = {};

    booths.forEach((booth) => {
      const marker = new window.google.maps.Marker({
        position: { lat: booth.lat, lng: booth.lng },
        map: googleMap.current,
        title: booth.name,
        animation: window.google.maps.Animation.DROP,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          fillColor: selectedBoothId === booth.id ? '#2563eb' : '#ffffff',
          fillOpacity: 1,
          strokeWeight: 2,
          strokeColor: '#2563eb',
          scale: 10,
        },
      });

      marker.addListener('click', () => {
        onMarkerClick(booth.id);
        infoWindow.current.setContent(`
          <div style="padding: 8px; font-family: sans-serif;">
            <h3 style="margin: 0; font-size: 14px; font-weight: bold; color: #111827;">${booth.name}</h3>
            <p style="margin: 4px 0 0; font-size: 12px; color: #6b7280;">${booth.address}</p>
            <a href="https://www.google.com/maps/dir/?api=1&destination=${booth.lat},${booth.lng}" target="_blank" style="display: inline-block; margin-top: 8px; font-size: 11px; font-weight: bold; color: #2563eb; text-decoration: none;">GET DIRECTIONS →</a>
          </div>
        `);
        infoWindow.current.open(googleMap.current, marker);
      });

      markers.current[booth.id] = marker;
    });
  }, [booths, isLoaded, selectedBoothId]);

  return (
    <div className="relative w-full h-full rounded-3xl overflow-hidden shadow-xl border border-gray-200 animate-fade-in bg-gray-100">
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Loading Google Maps...</p>
          </div>
        </div>
      )}
      <div ref={mapRef} className="w-full h-full" />
    </div>
  );
};
