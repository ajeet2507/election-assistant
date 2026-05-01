"use client";

import React, { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { MapView } from '../components/MapView';
import { LocationSearch } from '../components/LocationSearch';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Navigation, List, ChevronRight, X } from 'lucide-react';
import { ProtectedRoute } from "@/app/components/ProtectedRoute";

interface Booth {
  id: string;
  name: string;
  address: string;
  distance: string;
  lat: number;
  lng: number;
}

const mockBooths: Booth[] = [
  { 
    id: '1', 
    name: 'Central High School - PS 42', 
    address: '123 Election Ave, Downtown, Mumbai 400001', 
    distance: '0.8 km',
    lat: 19.0760, 
    lng: 72.8777 
  },
  { 
    id: '2', 
    name: 'Community Center Hall B', 
    address: '456 Democracy St, West District, Mumbai 400050', 
    distance: '1.5 km',
    lat: 19.0850, 
    lng: 72.8850 
  },
  { 
    id: '3', 
    name: 'St. Mary\'s Primary Wing', 
    address: '789 Voter Lane, East Sector, Mumbai 400072', 
    distance: '2.3 km',
    lat: 19.0600, 
    lng: 72.8600 
  },
];

export default function MapPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedBoothId, setSelectedBoothId] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [mapCenter, setMapCenter] = useState({ lat: 19.0760, lng: 72.8777 });
  const [showDrawer, setShowDrawer] = useState(true);
  const [booths, setBooths] = useState<Booth[]>([]);
  const [isSearchingNearby, setIsSearchingNearby] = useState(false);

  // Fetch nearby places dynamically
  React.useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const win = window as any;
    if (!win.google || !win.google.maps || !win.google.maps.places) return;
    
    setIsSearchingNearby(true);
    
    const maps = win.google.maps;
    
    // Create a dummy div for PlacesService (required by API)
    const dummyElement = document.createElement('div');
    const service = new maps.places.PlacesService(dummyElement);
    
    const request = {
      location: new maps.LatLng(mapCenter.lat, mapCenter.lng),
      radius: 3000, // 3km radius
      type: 'school' // Schools are commonly used as polling stations
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    service.nearbySearch(request, (results: any[], status: any) => {
      setIsSearchingNearby(false);
      if (status === maps.places.PlacesServiceStatus.OK && results) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const newBooths: Booth[] = results.slice(0, 10).map((place: any) => ({
          id: place.place_id || Math.random().toString(),
          name: place.name || 'Polling Station',
          address: place.vicinity || 'Address not available',
          distance: 'Nearby', // In a real app, you'd calculate exact distance with Geometry API
          lat: place.geometry?.location?.lat() || mapCenter.lat,
          lng: place.geometry?.location?.lng() || mapCenter.lng
        }));
        setBooths(newBooths);
        if (newBooths.length > 0) setSelectedBoothId(newBooths[0].id);
      } else {
        setBooths([]);
      }
    });
  }, [mapCenter]);

  const handleGetLocation = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setMapCenter({ lat: position.coords.latitude, lng: position.coords.longitude });
          setIsLocating(false);
        },
        () => setIsLocating(false)
      );
    } else {
      setIsLocating(false);
    }
  };

  const handleBoothSelect = (booth: Booth) => {
    setSelectedBoothId(booth.id);
    setMapCenter({ lat: booth.lat, lng: booth.lng });
  };

  return (
    <ProtectedRoute>
      <div className="h-screen bg-slate-50 flex font-sans overflow-hidden">
        <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
        
        <div className="flex-1 flex flex-col lg:pl-72 h-full relative z-10 transition-all duration-300">
          <Navbar onMenuClick={() => setSidebarOpen(true)} />
          
          <div className="flex-1 relative">
            {/* Map View */}
            <div className="absolute inset-0 z-0">
              <MapView 
                booths={booths} 
                selectedBoothId={selectedBoothId}
                onMarkerClick={(id) => {
                  const booth = booths.find(b => b.id === id);
                  if (booth) handleBoothSelect(booth);
                }}
                center={mapCenter}
              />
            </div>

            {/* Floating UI Elements */}
            <div className="absolute top-6 left-6 right-6 lg:left-8 lg:right-auto lg:w-[400px] z-10 space-y-4 pointer-events-none">
              {/* Search Bar */}
              <div className="pointer-events-auto">
                <div className="glass-card !bg-white/90 p-4 rounded-[2rem] shadow-2xl">
                  <LocationSearch 
                    onSearch={(q, loc) => loc && setMapCenter(loc)} 
                    onGetLocation={handleGetLocation} 
                    isLoading={isLocating}
                  />
                </div>
              </div>

              {/* Selected Place Overlay (Desktop) */}
              <AnimatePresence>
                {selectedBoothId && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="hidden lg:block pointer-events-auto"
                  >
                    <div className="glass-card !bg-white/90 p-6 rounded-[2rem] shadow-2xl border-indigo-100">
                      {booths.find(b => b.id === selectedBoothId) && (
                        <div className="space-y-4">
                          <div className="flex items-start justify-between">
                            <div className="p-3 bg-indigo-600 rounded-2xl text-white shadow-lg shadow-indigo-100">
                              <MapPin size={24} />
                            </div>
                            <button onClick={() => setSelectedBoothId(null)} className="p-2 text-slate-400 hover:text-slate-600">
                              <X size={20} />
                            </button>
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-slate-900">{booths.find(b => b.id === selectedBoothId)?.name}</h3>
                            <p className="text-sm text-slate-500 font-medium mt-1">{booths.find(b => b.id === selectedBoothId)?.address}</p>
                          </div>
                          <div className="flex items-center space-x-3 text-sm font-bold text-indigo-600 uppercase tracking-widest">
                            <Navigation size={16} />
                            <span>{booths.find(b => b.id === selectedBoothId)?.distance} away</span>
                          </div>
                          <div className="pt-2">
                            <button className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center space-x-2">
                              <span>Get Directions</span>
                              <ChevronRight size={18} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Bottom Drawer Toggle */}
            <button 
              onClick={() => setShowDrawer(true)}
              className="lg:hidden absolute bottom-6 left-1/2 -translate-x-1/2 z-20 bg-slate-900 text-white px-6 py-3 rounded-full font-bold shadow-2xl flex items-center space-x-2"
            >
              <List size={20} />
              <span>Show List</span>
            </button>

            {/* Results Sidebar (Desktop) / Bottom Sheet (Mobile) */}
            <AnimatePresence>
              {showDrawer && (
                <motion.div
                  initial={{ x: 400 }}
                  animate={{ x: 0 }}
                  exit={{ x: 400 }}
                  className="absolute right-0 top-0 bottom-0 w-full lg:w-[450px] z-30 pointer-events-none"
                >
                  <div className="h-full pointer-events-auto glass-card !bg-white/95 lg:!rounded-none lg:border-l border-slate-100 flex flex-col shadow-2xl">
                    <div className="p-8 border-b border-slate-50">
                      <div className="flex items-center justify-between mb-2">
                        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Nearby Booths</h2>
                        <button onClick={() => setShowDrawer(false)} className="lg:hidden p-2 text-slate-400">
                          <X size={24} />
                        </button>
                      </div>
                      <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">
                        {isSearchingNearby ? 'Searching for polling stations...' : `Found ${booths.length} stations in your area`}
                      </p>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                      {booths.map((booth) => (
                        <motion.div 
                          key={booth.id}
                          whileHover={{ scale: 1.02 }}
                          onClick={() => handleBoothSelect(booth)}
                          className={`p-6 rounded-[2rem] cursor-pointer transition-all duration-300 border ${
                            selectedBoothId === booth.id 
                              ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100 border-indigo-600' 
                              : 'bg-white text-slate-600 border-slate-100 hover:border-indigo-200 hover:shadow-lg'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-4">
                            <div className={`p-2 rounded-xl ${selectedBoothId === booth.id ? 'bg-white/20' : 'bg-slate-50'}`}>
                              <MapPin size={20} className={selectedBoothId === booth.id ? 'text-white' : 'text-indigo-600'} />
                            </div>
                            <span className={`text-[10px] font-bold uppercase tracking-widest ${selectedBoothId === booth.id ? 'text-white/80' : 'text-slate-400'}`}>
                              {booth.distance}
                            </span>
                          </div>
                          <h4 className="font-bold text-lg mb-1">{booth.name}</h4>
                          <p className={`text-sm font-medium ${selectedBoothId === booth.id ? 'text-white/70' : 'text-slate-400'}`}>{booth.address}</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Floating Toggle Controls */}
            {!showDrawer && (
              <button 
                onClick={() => setShowDrawer(true)}
                className="hidden lg:flex absolute right-6 top-6 z-20 bg-white p-4 rounded-2xl text-slate-600 shadow-xl hover:text-indigo-600 transition-all border border-slate-100"
              >
                <List size={24} />
              </button>
            )}

          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
