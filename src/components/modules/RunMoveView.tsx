import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Play,
  Pause,
  Square,
  Navigation,
  Trophy,
  AlertCircle,
  Footprints,
  Bike,
  Activity,
  Map as MapIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
} from 'recharts';
import {
  ActivityDayPoint,
  ActivityRecord,
  ActivityType,
} from '../../types/thrive';
import { DEFAULT_DEMO_ROUTE, getTodayDateKey } from '../../data/seedData';
import { GoogleMapLayerType, GoogleRouteMap } from './GoogleRouteMap';

interface RunMoveViewProps {
  activities: ActivityRecord[];
  activityDays: ActivityDayPoint[];
  onSaveActivity: (record: ActivityRecord) => void;
}

function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLon = ((b[1] - a[1]) * Math.PI) / 180;
  const lat1 = (a[0] * Math.PI) / 180;
  const lat2 = (b[0] * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function formatDuration(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatPace(secPerKm: number): string {
  if (!Number.isFinite(secPerKm) || secPerKm <= 0) return '--:--';
  const m = Math.floor(secPerKm / 60);
  const s = Math.floor(secPerKm % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const RunMoveView: React.FC<RunMoveViewProps> = ({
  activities,
  activityDays,
  onSaveActivity,
}) => {
  const [activityType, setActivityType] = useState<ActivityType>('running');
  const [trackingState, setTrackingState] = useState<'idle' | 'starting' | 'active' | 'paused'>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0);
  const [route, setRoute] = useState<[number, number][]>([]);
  const [gpsStatus, setGpsStatus] = useState<string>('GPS ready · waiting to start');
  const [gpsError, setGpsError] = useState<string>('');
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [savedToast, setSavedToast] = useState<string>('');
  const [mapMode, setMapMode] = useState<'leaflet' | 'google'>('leaflet');
  const [googleLayer, setGoogleLayer] = useState<GoogleMapLayerType>('roadmap');

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);
  const startMarkerRef = useRef<L.CircleMarker | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const routeRef = useRef<[number, number][]>([]);
  const lastAcceptedRef = useRef<{ point: [number, number]; timestamp: number } | null>(null);

  const stopGpsWatch = () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  };

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: DEFAULT_DEMO_ROUTE[0],
      zoom: 14,
      zoomControl: true,
    });

    // Do not use the public OSM volunteer tile servers: this app's requests
    // are being blocked by their usage policy. Use CARTO tiles instead.
    let usingFallbackTiles = false;
    const primaryTiles = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      maxZoom: 20,
    }).addTo(map);
    primaryTiles.once('tileerror', () => {
      if (usingFallbackTiles || !mapRef.current) return;
      usingFallbackTiles = true;
      map.removeLayer(primaryTiles);
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri',
        maxZoom: 19,
      }).addTo(map);
    });

    const poly = L.polyline([], {
      color: '#6B4EFF',
      weight: 5,
      opacity: 0.95,
      lineJoin: 'round',
    }).addTo(map);
    const currentMarker = L.circleMarker(DEFAULT_DEMO_ROUTE[0], {
      radius: 8,
      color: '#FFFFFF',
      weight: 3,
      fillColor: '#2563EB',
      fillOpacity: 1,
    });
    const startMarker = L.circleMarker(DEFAULT_DEMO_ROUTE[0], {
      radius: 7,
      color: '#FFFFFF',
      weight: 3,
      fillColor: '#18A558',
      fillOpacity: 1,
    });

    mapRef.current = map;
    polylineRef.current = poly;
    markerRef.current = currentMarker;
    startMarkerRef.current = startMarker;

    // Leaflet needs a size refresh after its parent becomes visible or finishes layout.
    const refreshMapSize = () => map.invalidateSize({ pan: false });
    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(refreshMapSize)
      : null;
    if (resizeObserver && mapContainerRef.current) resizeObserver.observe(mapContainerRef.current);
    const resizeTimer = window.setTimeout(refreshMapSize, 250);

    return () => {
      window.clearTimeout(resizeTimer);
      resizeObserver?.disconnect();
      stopGpsWatch();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (mapMode === 'leaflet') window.setTimeout(() => mapRef.current?.invalidateSize({ pan: false }), 100);
  }, [mapMode]);

  useEffect(() => {
    if (!polylineRef.current) return;
    polylineRef.current.setLatLngs(route);
    if (route.length) {
      const latest = route[route.length - 1];
      markerRef.current?.setLatLng(latest);
      if (mapRef.current) {
        if (!mapRef.current.hasLayer(markerRef.current!)) markerRef.current?.addTo(mapRef.current);
        if (route.length === 1) {
          startMarkerRef.current?.setLatLng(route[0]).addTo(mapRef.current!);
          mapRef.current.setView(latest, 17, { animate: true });
        } else {
          mapRef.current.panTo(latest, { animate: true });
        }
      }
    }
  }, [route]);

  useEffect(() => {
    if (trackingState !== 'active') return;
    const timer = window.setInterval(() => setElapsedSec((prev) => prev + 1), 1000);
    return () => window.clearInterval(timer);
  }, [trackingState]);

  const startTracking = () => {
    setGpsError('');
    setSavedToast('');

    if (!navigator.geolocation) {
      setGpsError('This browser does not support GPS. Open THRIVE in a phone browser with Location Services enabled.');
      setGpsStatus('GPS not supported');
      return;
    }
    if (!window.isSecureContext && window.location.hostname !== 'localhost') {
      setGpsError('Live GPS requires HTTPS. Open the deployed THRIVE app over HTTPS, or use localhost for development.');
      setGpsStatus('Secure connection required');
      return;
    }
    if (watchIdRef.current !== null) return;

    if (trackingState === 'idle') {
      routeRef.current = [];
      lastAcceptedRef.current = null;
      setRoute([]);
      setElapsedSec(0);
      setDistanceKm(0);
      setGpsAccuracy(null);
    }

    setTrackingState('starting');
    setGpsStatus('Waiting for a GPS fix. Keep this screen open and allow precise location.');
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const accuracy = position.coords.accuracy;
        setGpsAccuracy(Math.round(accuracy));
        // Phones often need several seconds to obtain a good fix. Accept usable
        // outdoor fixes up to 60 m instead of silently discarding everything >35 m.
        if (!Number.isFinite(accuracy) || accuracy > 60) {
          setGpsStatus(`Searching for a better GPS signal · accuracy ±${Math.round(accuracy)} m`);
          return;
        }

        const nextPoint: [number, number] = [
          position.coords.latitude,
          position.coords.longitude,
        ];
        const timestamp = position.timestamp || Date.now();
        const previous = lastAcceptedRef.current;

        if (previous) {
          const deltaKm = haversineKm(previous.point, nextPoint);
          const elapsedMs = Math.max(1, timestamp - previous.timestamp);
          const speedMps = (deltaKm * 1_000_000) / elapsedMs;
          const maxSpeed = activityType === 'cycling' ? 35 : activityType === 'running' ? 12 : 8;
          // Ignore small GPS drift and impossible jumps, but retain normal walking steps.
          if (deltaKm < 0.002 || speedMps > maxSpeed) return;
          setDistanceKm((current) => Number((current + deltaKm).toFixed(3)));
        } else {
          startMarkerRef.current?.setLatLng(nextPoint);
        }

        lastAcceptedRef.current = { point: nextPoint, timestamp };
        routeRef.current = [...routeRef.current, nextPoint];
        setRoute(routeRef.current);
        setTrackingState('active');
        setGpsStatus(`Tracking live · GPS accuracy ±${Math.round(accuracy)} m`);
      },
      (error) => {
        if (error.code === 3) {
          // A timeout can be transient while a phone is acquiring GPS; keep watch alive.
          setGpsStatus('GPS is taking longer than expected · still searching for location');
          return;
        }
        const message =
          error.code === 1
            ? 'Location permission was denied. Allow precise location access for this site in your browser settings.'
            : 'Your device could not get a location fix. Turn on Location Services, move outdoors and try again.';
        setGpsError(message);
        setGpsStatus('GPS unavailable');
        stopGpsWatch();
        setTrackingState(routeRef.current.length ? 'paused' : 'idle');
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 60000 },
    );
  };

  const pauseTracking = () => {
    stopGpsWatch();
    // Prevent distance being measured across the paused interval when GPS resumes.
    lastAcceptedRef.current = null;
    setTrackingState('paused');
    setGpsStatus('Paused · route saved in this session');
  };

  const endAndSaveWorkout = () => {
    stopGpsWatch();
    if (routeRef.current.length < 2 || distanceKm <= 0) {
      setGpsError('Not enough GPS movement to save this activity yet. Walk or run a little farther before ending.');
      setGpsStatus('Waiting for a valid GPS route');
      setTrackingState(routeRef.current.length ? 'paused' : 'idle');
      return;
    }

    const finalDist = distanceKm;
    const finalDur = elapsedSec;
    const avgPace = finalDist > 0 ? Math.round(finalDur / finalDist) : 0;
    const calFactor = activityType === 'running' ? 62 : activityType === 'cycling' ? 32 : 46;
    const caloriesKcal = Math.round(finalDist * calFactor);
    const steps = activityType === 'cycling' ? 0 : Math.round(finalDist * 1240);

    const record: ActivityRecord = {
      id: `act-${Date.now()}`,
      type: activityType,
      title: `${activityType.charAt(0).toUpperCase() + activityType.slice(1)} Session`,
      dateKey: getTodayDateKey(),
      durationSec: finalDur,
      distanceKm: Number(finalDist.toFixed(2)),
      avgPaceSecPerKm: avgPace,
      caloriesKcal,
      steps,
      route: routeRef.current.slice(),
    };
    onSaveActivity(record);
    routeRef.current = [];
    lastAcceptedRef.current = null;
    setTrackingState('idle');
    setRoute([]);
    setElapsedSec(0);
    setDistanceKm(0);
    setGpsStatus('Activity saved · ready for your next session');
    setSavedToast(`Saved ${record.distanceKm} km ${record.type} with GPS route.`);
    window.setTimeout(() => setSavedToast(''), 5000);
  };

  const currentPaceSec = distanceKm > 0.02 ? elapsedSec / distanceKm : 0;
  const estCalories = Math.round(
    distanceKm * (activityType === 'running' ? 62 : activityType === 'cycling' ? 32 : 46),
  );
  const estSteps = activityType === 'cycling' ? 0 : Math.round(distanceKm * 1240);

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1638]">
            Run & Move
          </h1>
          <p className="text-sm text-[#6E648C]">
            Live GPS route tracking for running, walking, and cycling.
          </p>
        </div>

        {/* Mode Segmented Toggle */}
        <div className="flex items-center gap-1 p-1 bg-white rounded-full border border-[#EAE4FA]">
          {(
            [
              { id: 'running', label: 'Running', Icon: Activity },
              { id: 'walking', label: 'Walking', Icon: Footprints },
              { id: 'cycling', label: 'Cycling', Icon: Bike },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActivityType(id)}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                activityType === id
                  ? 'bg-[#6B4EFF] text-white'
                  : 'text-[#5B507A] hover:bg-[#F3EEFF]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Browser GPS Notice */}
      <div className="flex items-start gap-2.5 px-4 py-2.5 rounded-2xl bg-white/80 border border-[#E6DDFB] text-xs text-[#5B507A]">
        <Navigation className="w-4 h-4 text-[#6B4EFF] shrink-0 mt-0.5" />
        <span>
          {gpsStatus}{gpsAccuracy !== null ? ` · ±${gpsAccuracy} m` : ''}. Keep this screen open while recording; phone browsers may pause GPS in the background.
        </span>
      </div>

      {gpsError && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FEF3F2] border border-[#FECDCA] text-xs text-[#B42318]">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{gpsError}</span>
        </div>
      )}

      {savedToast && (
        <div className="px-4 py-2.5 rounded-2xl bg-[#E8F8EE] border border-[#BDE9CC] text-xs font-medium text-[#166534]">
          {savedToast}
        </div>
      )}

      {/* Map + Live Metrics Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 thrive-card rounded-[26px] overflow-hidden min-h-[340px] relative">
          <div className="absolute right-3 top-3 z-20 flex rounded-xl bg-white/95 p-1 shadow">
            <button type="button" onClick={() => setMapMode('leaflet')} className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold ${mapMode === 'leaflet' ? 'bg-[#6B4EFF] text-white' : 'text-[#5B507A]'}`}>Leaflet</button>
            <button type="button" onClick={() => setMapMode('google')} className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold ${mapMode === 'google' ? 'bg-[#6B4EFF] text-white' : 'text-[#5B507A]'}`}><MapIcon className="mr-1 inline h-3 w-3"/>Google Maps</button>
          </div>
          <div ref={mapContainerRef} style={{ height: 340 }} className={`w-full min-h-[340px] z-0 ${mapMode === 'leaflet' ? 'block' : 'hidden'}`} />
          {mapMode === 'google' && <GoogleRouteMap route={route} layer={googleLayer} onLayerChange={setGoogleLayer} onUnavailable={() => setMapMode('leaflet')} height={340} />}
        </div>

        <div className="lg:col-span-5 thrive-card rounded-[26px] p-5 flex flex-col justify-between gap-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#F8F5FF] p-4">
              <p className="font-display text-2xl font-bold text-[#1E1638] tabular-nums">
                {distanceKm.toFixed(2)} <span className="text-sm font-medium text-[#6E648C]">km</span>
              </p>
              <p className="text-xs text-[#6E648C] mt-0.5">Distance</p>
            </div>
            <div className="rounded-2xl bg-[#F8F5FF] p-4">
              <p className="font-mono text-2xl font-bold text-[#1E1638] tabular-nums">
                {formatDuration(elapsedSec)}
              </p>
              <p className="text-xs text-[#6E648C] mt-0.5">Duration</p>
            </div>
            <div className="rounded-2xl bg-[#F8F5FF] p-4">
              <p className="font-mono text-2xl font-bold text-[#1E1638] tabular-nums">
                {formatPace(currentPaceSec)} <span className="text-xs font-medium text-[#6E648C]">/km</span>
              </p>
              <p className="text-xs text-[#6E648C] mt-0.5">Avg Pace</p>
            </div>
            <div className="rounded-2xl bg-[#F8F5FF] p-4">
              <p className="font-display text-2xl font-bold text-[#1E1638] tabular-nums">
                {estCalories} <span className="text-sm font-medium text-[#6E648C]">kcal</span>
              </p>
              <p className="text-xs text-[#6E648C] mt-0.5">
                Calories {estSteps > 0 ? `· ${estSteps.toLocaleString()} steps` : ''}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {trackingState === 'active' ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={pauseTracking}
                  className="inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#6B4EFF] text-white text-sm font-semibold hover:bg-[#5A3EE8] cursor-pointer"
                >
                  <Pause className="w-4 h-4" />
                  Pause
                </button>
                <button
                  type="button"
                  onClick={endAndSaveWorkout}
                  className="inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#24194A] text-white text-sm font-semibold hover:bg-[#352669] cursor-pointer"
                >
                  <Square className="w-4 h-4" />
                  End & Save
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={startTracking}
                  disabled={trackingState === 'starting'}
                  className="inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#6B4EFF] text-white text-sm font-semibold hover:bg-[#5A3EE8] cursor-pointer disabled:opacity-60"
                >
                  <Play className="w-4 h-4" />
                  {trackingState === 'paused' ? 'Resume GPS' : trackingState === 'starting' ? 'GPS starting…' : 'Start GPS'}
                </button>

              </div>
            )}
          </div>
        </div>
      </div>

      {/* Weekly Stats + Personal Records */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 thrive-card rounded-[24px] p-5">
          <h3 className="font-display text-base font-semibold text-[#1E1638] mb-3">
            Weekly Distance (km)
          </h3>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityDays} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#7C729B', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #EAE4FA', fontSize: 12 }} />
                <Bar dataKey="distanceKm" name="km" fill="#7C4DFF" radius={[8, 8, 6, 6]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 thrive-card rounded-[24px] p-5">
          <h3 className="font-display text-base font-semibold text-[#1E1638] mb-3">
            Personal Records
          </h3>
          <div className="space-y-2.5">
            {[
              { label: '5K', value: '32:10' },
              { label: '10K', value: '1:05:23' },
              { label: 'Half Marathon', value: '2:12:45' },
            ].map((pr) => (
              <div key={pr.label} className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-[#F8F5FF]">
                <div className="flex items-center gap-2.5">
                  <Trophy className="w-4 h-4 text-[#D97706]" />
                  <span className="text-sm font-medium text-[#1E1638]">{pr.label}</span>
                </div>
                <span className="font-mono text-sm font-semibold text-[#4E31E0] tabular-nums">
                  {pr.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity History */}
      <div className="thrive-card rounded-[24px] p-5">
        <h3 className="font-display text-base font-semibold text-[#1E1638] mb-3">
          Recent Activity History
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-[#7C729B] border-b border-[#F0EBFA]">
                <th className="py-2 pr-3 font-medium">Activity</th>
                <th className="py-2 px-3 font-medium">Type</th>
                <th className="py-2 px-3 font-medium text-right">Distance</th>
                <th className="py-2 px-3 font-medium text-right">Time</th>
                <th className="py-2 px-3 font-medium text-right">Avg Pace</th>
                <th className="py-2 pl-3 font-medium text-right">Calories</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F1FD] tabular-nums">
              {activities.map((a) => (
                <tr key={a.id} className="hover:bg-[#FAF8FF]">
                  <td className="py-2.5 pr-3 font-medium text-[#1E1638]">{a.title}</td>
                  <td className="py-2.5 px-3 text-[#6E648C] capitalize">{a.type}</td>
                  <td className="py-2.5 px-3 text-right font-medium text-[#1E1638]">
                    {a.distanceKm.toFixed(2)} km
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#524675]">
                    {formatDuration(a.durationSec)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#524675]">
                    {formatPace(a.avgPaceSecPerKm)} /km
                  </td>
                  <td className="py-2.5 pl-3 text-right text-[#4E31E0] font-semibold">
                    {a.caloriesKcal} kcal
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
