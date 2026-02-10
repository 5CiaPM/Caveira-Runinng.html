
import React, { useState, useEffect, useRef } from 'react';
import { ActivityType, ActivitySession, Coordinate, UserStats } from './types';
import { SkullIcon, Logo } from './components/Icons';
import MetricCard from './components/MetricCard';
import ActivityMap from './components/ActivityMap';
import { calculateDistance, formatDuration, calculatePace, calculateCalories } from './utils/physics';
import { Play, Square, Pause, Map as MapIcon, History, BarChart3, Settings, Bike, PersonStanding, Flame } from 'lucide-react';

const App: React.FC = () => {
  // Navigation State
  const [activeTab, setActiveTab] = useState<'home' | 'history' | 'stats'>('home');
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  // Session Data
  const [currentSession, setCurrentSession] = useState<Partial<ActivitySession> | null>(null);
  const [history, setHistory] = useState<ActivitySession[]>([]);
  const [selectedType, setSelectedType] = useState<ActivityType>(ActivityType.RUN);
  
  // Real-time metrics
  const [seconds, setSeconds] = useState(0);
  const [distance, setDistance] = useState(0); // meters
  const [path, setPath] = useState<Coordinate[]>([]);
  
  // Refs
  // Fixed: Replaced NodeJS.Timeout with number for browser environment compatibility
  const timerRef = useRef<number | null>(null);
  const watchIdRef = useRef<number | null>(null);

  // Load history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('caveira_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('caveira_history', JSON.stringify(history));
  }, [history]);

  const startTracking = () => {
    if (navigator.geolocation) {
      setIsRecording(true);
      setIsPaused(false);
      setSeconds(0);
      setDistance(0);
      setPath([]);
      
      setCurrentSession({
        id: Date.now().toString(),
        type: selectedType,
        startTime: Date.now(),
        path: []
      });

      // Start Timer
      // Fixed: Casting return value of setInterval to number to match browser return type
      timerRef.current = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000) as unknown as number;

      // Start GPS
      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          const newCoord: Coordinate = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            timestamp: position.timestamp,
            speed: position.coords.speed
          };

          setPath(prevPath => {
            if (prevPath.length > 0) {
              const last = prevPath[prevPath.length - 1];
              const distToAdd = calculateDistance(last, newCoord);
              // Filter out tiny jumps or GPS noise
              if (distToAdd > 1) {
                setDistance(d => d + distToAdd);
                return [...prevPath, newCoord];
              }
              return prevPath;
            }
            return [newCoord];
          });
        },
        (error) => console.error(error),
        // Fixed: Removed 'distanceFilter' which is not a standard PositionOptions property in Web Geolocation API
        { enableHighAccuracy: true }
      );
    } else {
      alert("GPS não disponível no seu dispositivo.");
    }
  };

  const pauseTracking = () => {
    if (isPaused) {
      setIsPaused(false);
      // Fixed: Casting return value of setInterval to number
      timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000) as unknown as number;
    } else {
      setIsPaused(true);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const stopTracking = () => {
    setIsRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);

    const finalSession: ActivitySession = {
      id: currentSession?.id || Date.now().toString(),
      type: selectedType,
      startTime: currentSession?.startTime || Date.now(),
      endTime: Date.now(),
      duration: seconds,
      distance: distance,
      calories: calculateCalories(selectedType, distance, seconds),
      path: path,
      averageSpeed: (distance / seconds) * 3.6 || 0,
      maxSpeed: Math.max(...path.map(p => p.speed || 0)) * 3.6 || 0,
      averagePace: calculatePace(distance, seconds)
    };

    setHistory(prev => [finalSession, ...prev]);
    setCurrentSession(null);
    setSeconds(0);
    setDistance(0);
    setPath([]);
    setActiveTab('history');
  };

  const renderHome = () => (
    <div className="flex flex-col h-full px-6 pt-8 pb-24 overflow-y-auto">
      <Logo />
      
      <div className="mt-12 flex flex-col items-center">
        <h1 className="text-3xl font-orbitron font-black text-white text-center mb-2">
          PRONTO PARA <span className="text-[#39FF14]">VENCER?</span>
        </h1>
        <p className="text-zinc-500 text-sm mb-8">Selecione sua atividade e supere seus limites.</p>

        <div className="grid grid-cols-3 gap-4 w-full mb-12">
          {[
            { id: ActivityType.RUN, icon: PersonStanding, label: 'Corrida' },
            { id: ActivityType.WALK, icon: PersonStanding, label: 'Caminhada' },
            { id: ActivityType.BIKE, icon: Bike, label: 'Ciclismo' }
          ].map((type) => (
            <button
              key={type.id}
              onClick={() => setSelectedType(type.id)}
              className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all ${
                selectedType === type.id 
                  ? 'bg-zinc-800 border-[#39FF14] text-[#39FF14]' 
                  : 'bg-zinc-900 border-zinc-800 text-zinc-500'
              }`}
            >
              <type.icon size={24} />
              <span className="text-[10px] uppercase font-bold mt-2">{type.label}</span>
            </button>
          ))}
        </div>

        <button 
          onClick={startTracking}
          className="group relative flex items-center justify-center w-48 h-48 rounded-full bg-zinc-900 border-4 border-zinc-800 hover:border-[#39FF14]/50 transition-all active:scale-95 neon-glow overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-[#39FF14]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="flex flex-col items-center gap-2">
            <SkullIcon className="w-20 h-20 text-[#39FF14] skull-glow animate-pulse" />
            <span className="font-orbitron text-sm font-black text-[#39FF14] tracking-widest">INICIAR</span>
          </div>
        </button>
      </div>

      <div className="mt-12">
        <h3 className="text-xs font-orbitron font-bold text-zinc-500 uppercase tracking-widest mb-4">Última Atividade</h3>
        {history.length > 0 ? (
          <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center">
                <SkullIcon className="w-6 h-6 text-[#39FF14]" />
              </div>
              <div>
                <p className="text-white font-bold">{history[0].type === ActivityType.RUN ? 'Corrida Matinal' : history[0].type === ActivityType.BIKE ? 'Pedal Noturno' : 'Caminhada'}</p>
                <p className="text-xs text-zinc-500">{new Date(history[0].startTime).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[#39FF14] font-orbitron font-bold">{(history[0].distance / 1000).toFixed(2)} km</p>
              <p className="text-xs text-zinc-500">{history[0].averagePace} /km</p>
            </div>
          </div>
        ) : (
          <p className="text-zinc-600 text-sm text-center py-4 italic">Nenhuma atividade registrada ainda.</p>
        )}
      </div>
    </div>
  );

  const renderActiveSession = () => (
    <div className="flex flex-col h-full bg-black relative">
      <div className="flex-1 p-4 pb-2">
        <ActivityMap path={path} isTracking={isRecording} />
      </div>

      <div className="bg-zinc-950/90 backdrop-blur-md p-6 rounded-t-[32px] border-t border-zinc-800 shadow-2xl space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <MetricCard label="Distância" value={(distance / 1000).toFixed(2)} unit="KM" highlight />
          <MetricCard label="Tempo" value={formatDuration(seconds)} unit="H:M:S" />
          <MetricCard label="Ritmo" value={calculatePace(distance, seconds)} unit="/KM" />
          <MetricCard label="Calorias" value={calculateCalories(selectedType, distance, seconds)} unit="KCAL" />
        </div>

        <div className="flex items-center justify-center gap-6 pt-4">
          <button 
            onClick={pauseTracking}
            className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center text-white border border-zinc-700 active:scale-95 transition-transform"
          >
            {isPaused ? <Play size={24} fill="currentColor" /> : <Pause size={24} fill="currentColor" />}
          </button>
          
          <button 
            onClick={stopTracking}
            className="w-20 h-20 rounded-full bg-[#39FF14] flex items-center justify-center text-black shadow-[0_0_20px_rgba(57,255,20,0.4)] active:scale-95 transition-transform"
          >
            <Square size={28} fill="currentColor" />
          </button>
        </div>
      </div>
    </div>
  );

  const renderHistory = () => (
    <div className="flex flex-col h-full px-6 pt-8 pb-24 overflow-y-auto">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-orbitron font-black text-white">HISTÓRICO</h2>
        <button 
          onClick={() => { if(confirm('Limpar histórico?')) setHistory([]); }}
          className="text-xs text-zinc-600 underline"
        >
          Limpar Tudo
        </button>
      </div>

      <div className="space-y-4">
        {history.map((activity) => (
          <div key={activity.id} className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${activity.type === ActivityType.RUN ? 'bg-orange-500/20 text-orange-500' : activity.type === ActivityType.BIKE ? 'bg-blue-500/20 text-blue-500' : 'bg-[#39FF14]/20 text-[#39FF14]'}`}>
                  {activity.type === ActivityType.RUN ? <PersonStanding size={20} /> : activity.type === ActivityType.BIKE ? <Bike size={20} /> : <PersonStanding size={20} />}
                </div>
                <div>
                  <h4 className="text-white font-bold">{activity.type === ActivityType.RUN ? 'Corrida' : activity.type === ActivityType.BIKE ? 'Ciclismo' : 'Caminhada'}</h4>
                  <p className="text-xs text-zinc-500">{new Date(activity.startTime).toLocaleString('pt-BR')}</p>
                </div>
              </div>
              <span className="text-[#39FF14] font-orbitron font-bold">+ {activity.calories} kcal</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="bg-black/40 p-2 rounded-lg text-center">
                <p className="text-[8px] uppercase text-zinc-600 font-bold mb-1">Distância</p>
                <p className="text-sm font-bold">{(activity.distance / 1000).toFixed(2)} km</p>
              </div>
              <div className="bg-black/40 p-2 rounded-lg text-center">
                <p className="text-[8px] uppercase text-zinc-600 font-bold mb-1">Tempo</p>
                <p className="text-sm font-bold">{formatDuration(activity.duration)}</p>
              </div>
              <div className="bg-black/40 p-2 rounded-lg text-center">
                <p className="text-[8px] uppercase text-zinc-600 font-bold mb-1">Ritmo</p>
                <p className="text-sm font-bold">{activity.averagePace}/km</p>
              </div>
            </div>
          </div>
        ))}
        {history.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-600">
            <History size={48} className="mb-4 opacity-20" />
            <p>Nenhuma atividade encontrada.</p>
          </div>
        )}
      </div>
    </div>
  );

  const renderStats = () => {
    const totalDist = history.reduce((acc, curr) => acc + curr.distance, 0) / 1000;
    const totalKcal = history.reduce((acc, curr) => acc + curr.calories, 0);
    const totalTime = history.reduce((acc, curr) => acc + curr.duration, 0);

    return (
      <div className="flex flex-col h-full px-6 pt-8 pb-24 overflow-y-auto">
        <h2 className="text-2xl font-orbitron font-black text-white mb-8 uppercase">EVOLUÇÃO</h2>
        
        <div className="bg-gradient-to-br from-zinc-800 to-zinc-950 p-6 rounded-3xl border border-zinc-800 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <SkullIcon className="w-24 h-24 text-[#39FF14]" />
          </div>
          <p className="text-xs uppercase font-orbitron text-zinc-400 mb-2">Nível Pro</p>
          <div className="flex items-end gap-2 mb-4">
            <span className="text-5xl font-orbitron font-black text-white">08</span>
            <span className="text-sm font-bold text-[#39FF14] mb-1">RANK #12</span>
          </div>
          <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden mb-2">
            <div className="h-full bg-[#39FF14] shadow-[0_0_10px_rgba(57,255,20,0.5)]" style={{ width: '65%' }}></div>
          </div>
          <p className="text-right text-[10px] text-zinc-500 font-bold uppercase">650 / 1000 XP PARA O NÍVEL 09</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800">
            <BarChart3 className="text-[#39FF14] mb-2" size={20} />
            <p className="text-xs text-zinc-500 uppercase font-bold">Total Km</p>
            <p className="text-xl font-orbitron font-bold text-white">{totalDist.toFixed(1)}</p>
          </div>
          <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800">
            <Flame className="text-orange-500 mb-2" size={20} />
            <p className="text-xs text-zinc-500 uppercase font-bold">Total Kcal</p>
            <p className="text-xl font-orbitron font-bold text-white">{totalKcal}</p>
          </div>
          <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800">
            <PersonStanding className="text-blue-500 mb-2" size={20} />
            <p className="text-xs text-zinc-500 uppercase font-bold">Atividades</p>
            <p className="text-xl font-orbitron font-bold text-white">{history.length}</p>
          </div>
          <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800">
            <History className="text-purple-500 mb-2" size={20} />
            <p className="text-xs text-zinc-500 uppercase font-bold">Tempo Total</p>
            <p className="text-xl font-orbitron font-bold text-white">{(totalTime / 3600).toFixed(1)}h</p>
          </div>
        </div>

        <h3 className="text-xs font-orbitron font-bold text-zinc-500 uppercase tracking-widest mb-4">Badges Conquistadas</h3>
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="flex-shrink-0 w-16 h-16 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center grayscale">
              <SkullIcon className="w-8 h-8 text-[#39FF14]/50" />
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (isRecording) {
    return (
      <div className="fixed inset-0 bg-black z-50">
        {renderActiveSession()}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-black max-w-md mx-auto relative overflow-hidden shadow-[0_0_50px_rgba(0,0,0,1)]">
      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'home' && renderHome()}
        {activeTab === 'history' && renderHistory()}
        {activeTab === 'stats' && renderStats()}
      </div>

      {/* Navigation Bar */}
      <nav className="absolute bottom-0 left-0 right-0 bg-zinc-950/80 backdrop-blur-lg border-t border-zinc-800 px-8 py-4 flex items-center justify-between z-10">
        <button 
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'home' ? 'text-[#39FF14]' : 'text-zinc-500'}`}
        >
          <MapIcon size={20} />
          <span className="text-[10px] font-bold uppercase">Explorar</span>
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'history' ? 'text-[#39FF14]' : 'text-zinc-500'}`}
        >
          <History size={20} />
          <span className="text-[10px] font-bold uppercase">Histórico</span>
        </button>
        <button 
          onClick={() => setActiveTab('stats')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'stats' ? 'text-[#39FF14]' : 'text-zinc-500'}`}
        >
          <BarChart3 size={20} />
          <span className="text-[10px] font-bold uppercase">Status</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-zinc-500">
          <Settings size={20} />
          <span className="text-[10px] font-bold uppercase">Perfil</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
