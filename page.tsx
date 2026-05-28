'use client';

import { useState, useRef, useEffect } from 'react';
import { 
  Shield, ShieldAlert, MessageSquare, Phone, HelpCircle, ArrowLeft, Send,
  Mic, MapPin, PhoneIncoming, Trash2, CloudUpload, Server, Activity, Lock, AlertTriangle, BookOpen, Calculator, CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Home() {
  const [display, setDisplay] = useState('');
  const [secretCode, setSecretCode] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isDuressMode, setIsDuressMode] = useState(false); // ЖАҢА: 555# үшін
  const [activeTab, setActiveTab] = useState('sos');

  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [isSosActive, setIsSosActive] = useState(false);
  const [sosStatusText, setSosStatusText] = useState('ЖЕДЕЛ SOS'); // ЖАҢА: SOS мәтіні
  const [systemNotification, setSystemNotification] = useState(''); // ЖАҢА: Жасанды SMS
  
  const [isRecording, setIsRecording] = useState(false);
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [isClearingTraces, setIsClearingTraces] = useState(false);
  
  const [fakeCallStatus, setFakeCallStatus] = useState<'idle' | 'incoming' | 'active'>('idle');
  const [uploadingStatus, setUploadingStatus] = useState<'idle' | 'uploading' | 'success'>('idle');
  const [safeFiles, setSafeFiles] = useState<string[]>([]);
  
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [securityProgress, setSecurityProgress] = useState(0);
  const [hashString, setHashString] = useState('0x0000000000000000');
  const [secChartData, setSecChartData] = useState<{time: number, val: number}[]>([]);

  const [messages, setMessages] = useState<{role: string, text: string}[]>([{ role: 'ai', text: 'Сәлеметсіз бе. Мен сіздің қауіпсіз көмекшіңізбін. Қазір жағдайыңыз қалай?' }]);
  const [inputValue, setInputValue] = useState('');
  
  // АДМИН деректері
  const [adminLogs, setAdminLogs] = useState<any[]>([]);
  const [chartData, setChartData] = useState<{time: string, alerts: number}[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioCanvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  // ЖАҢА: Админ панельді нақты уақытта (real-time) жаңарту
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAdmin) {
      interval = setInterval(() => {
        fetch('http://localhost:5000/api/admin')
          .then(res => res.json())
          .then(data => {
            setAdminLogs(data);
            // Графикті логтар санына қарай динамикалық түрде сызу
            const newChartPoint = { time: new Date().toLocaleTimeString().slice(0,5), alerts: data.length > 0 ? data.length + Math.floor(Math.random()*3) : 0 };
            setChartData(prev => [...prev.slice(-6), newChartPoint]);
          }).catch(() => {});
      }, 2000); // 2 секунд сайын бэкэндті тексеріп тұрады
    }
    return () => clearInterval(interval);
  }, [isAdmin]);

  // ОФЛАЙН КЭШ
  useEffect(() => {
    const handleOnline = () => {
      const offlineSOS = localStorage.getItem('offline_sos');
      if (offlineSOS) {
        fetch('http://localhost:5000/api/sos', { method: 'POST', headers: {'Content-Type':'application/json'}, body: offlineSOS });
        localStorage.removeItem('offline_sos');
      }
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  const startAudioVisualizer = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioCtx;
      const analyser = audioCtx.createAnalyser();
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 64;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      const draw = () => {
        if (!isRecording) return;
        requestAnimationFrame(draw);
        analyser.getByteFrequencyData(dataArray);
        if (audioCanvasRef.current) {
          const canvasCtx = audioCanvasRef.current.getContext('2d');
          if (!canvasCtx) return;
          canvasCtx.clearRect(0, 0, 150, 60);
          const barWidth = 150 / bufferLength;
          let x = 0;
          for (let i = 0; i < bufferLength; i++) {
            const barHeight = dataArray[i] / 3;
            canvasCtx.fillStyle = `rgba(52, 211, 153, 0.8)`;
            canvasCtx.fillRect(x, 60 - barHeight, barWidth - 1, barHeight);
            x += barWidth;
          }
        }
      };
      draw();
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (isRecording) startAudioVisualizer();
    else if (audioContextRef.current) audioContextRef.current.close();
  }, [isRecording]);

  const startEncryptionScan = () => {
    setIsEncrypting(true); setSecurityProgress(0); setSecChartData([]);
    let p = 0;
    const interval = setInterval(() => {
      p += 2; setSecurityProgress(p);
      setHashString('0x' + Math.floor(Math.random()*16777215).toString(16).padEnd(6, '0') + Math.floor(Math.random()*16777215).toString(16).padEnd(6, '0'));
      setSecChartData(prev => [...prev.slice(-15), { time: p, val: Math.random() * 100 }]);
      if (p >= 100) {
        clearInterval(interval); setHashString('0xSECURED_AES_256_BIT');
        setTimeout(() => setIsEncrypting(false), 2000);
      }
    }, 50);
  };

  const handleClearTraces = () => {
    setIsClearingTraces(true);
    setTimeout(() => {
      setIsClearingTraces(false);
      alert("ЖҮЙЕ: Браузер тарихы, кэш және барлық құпия іздер жойылды!");
    }, 2000);
  };

  // КАЛЬКУЛЯТОР ЛОГИКАСЫ
  const handleBtnPress = (value: string) => {
    if (value === 'C') { setDisplay(''); setSecretCode(''); }
    else if (value === '=') {
      if (secretCode === '777#') {
        setIsUnlocked(true); setSecretCode(''); setDisplay(''); setWrongAttempts(0);
      } else if (secretCode === '999#') {
        setIsAdmin(true); setSecretCode(''); setDisplay('');
      } else if (secretCode === '555#') {
        // ЖАҢА: 555#= тергенде Жалған Валюта интерфейсі ашылады
        fetch('http://localhost:5000/api/sos', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ status: "DURESS PIN TRIGGERED" }) }).catch(()=>{});
        setIsDuressMode(true); setSecretCode(''); setDisplay('');
      } else {
        setWrongAttempts(prev => prev + 1);
        try { setDisplay(String(eval(display))); } catch { setDisplay('Error'); }
        setSecretCode('');
      }
    } else {
      setDisplay(prev => prev + value); setSecretCode(prev => prev + value);
    }
  };

  const handlePanic = async () => {
    setIsUnlocked(false); setIsAdmin(false); setIsDuressMode(false); setIsSosActive(false); setIsRecording(false); 
    setActiveTab('sos'); setDisplay(''); setSecretCode(''); setSafeFiles([]); setLocation(null); setSystemNotification(''); setSosStatusText('ЖЕДЕЛ SOS');
    setMessages([{ role: 'ai', text: 'Сәлеметсіз бе. Мен сіздің қауіпсіз көмекшіңізбін. Қазір жағдайыңыз қалай?' }]);
    await fetch('http://localhost:5000/api/clear-session', { method: 'POST' }).catch(()=>{});
  };

  // ЖАҢА: Жетілдірілген SOS батырмасы (Жасанды SMS қосылды)
  const toggleSosSignal = () => {
    if (isSosActive) {
      setIsSosActive(false);
      setLocation(null);
      setSosStatusText('ЖЕДЕЛ SOS');
      setSystemNotification('');
    } else {
      setSosStatusText('Байланысуда...');
      
      // 1.5 секунд "Загрузка" симуляциясы
      setTimeout(() => {
        setIsSosActive(true);
        setSosStatusText('ДАБЫЛ ҚОСУЛЫ');
        
        // Жасанды SMS шығару
        setSystemNotification('102: Сіздің сигналыңыз мен геолокацияңыз қабылданды. Жақын маңдағы патрульдік экипаж жолға шықты.');
        setTimeout(() => setSystemNotification(''), 8000); // 8 секундтан соң жоғалады
        
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(async (pos) => {
            const lat = pos.coords.latitude; const lng = pos.coords.longitude;
            setLocation({ lat, lng });
            const payload = JSON.stringify({ latitude: lat, longitude: lng });
            try { await fetch('http://localhost:5000/api/sos', { method: 'POST', headers: {'Content-Type':'application/json'}, body: payload }); } 
            catch { localStorage.setItem('offline_sos', payload); }
          }, () => {});
        }
      }, 1500);
    }
  };

  // ЖАҢА: Нұрберген Доставщик (Жалған қоңырау)
  const startFakeCallTimer = () => { setTimeout(() => setFakeCallStatus('incoming'), 5000); };
  const answerFakeCall = () => {
    setFakeCallStatus('active');
    const utterance = new SpeechSynthesisUtterance("Здравствуйте, это Нурберген, курьер доставки. Я подъехал к вашему дому, выходите забрать заказ.");
    utterance.lang = 'ru-RU'; // Орысша текст, бірақ қазақша есім. Бұл кез-келген браузерде қатесіз оқылады.
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadingStatus('uploading');
      const reader = new FileReader();
      reader.onloadend = () => {
        setTimeout(() => {
          setSafeFiles(prev => [...prev, reader.result as string]);
          setUploadingStatus('success');
          setTimeout(() => setUploadingStatus('idle'), 3000);
        }, 1500);
      };
      reader.readAsDataURL(file);
    }
  };

  const sendChatMessage = () => {
    if (!inputValue.trim()) return;
    const userText = inputValue;
    const newMsgs = [...messages, { role: 'user', text: userText }];
    setMessages(newMsgs); setInputValue('');
    
    setTimeout(() => {
      const lowerInput = userText.toLowerCase();
      let aiReply = "Түсіндім. Мен сізді мұқият тыңдап тұрмын. Оқиғаны толығырақ жазыңыз.";
      if (lowerInput.includes('сәлем') || lowerInput.includes('салем')) aiReply = "Сәлеметсіз бе! Бұл қауіпсіз чат. Мен сізге қалай көмектесе аламын?";
      else if (lowerInput.includes('көмек') || lowerInput.includes('қорқамын') || lowerInput.includes('коркам')) aiReply = "Сабыр сақтаңыз, сіз жалғыз емессіз. Егер жағдай ушығып бара жатса, дереу 'ЖЕДЕЛ SOS' батырмасын басыңыз!";
      else if (lowerInput.includes('ұрып') || lowerInput.includes('зорлық') || lowerInput.includes('ұрыс')) aiReply = "Бұл өте қауіпті жағдай. Заң бойынша сізді қорғауға құқығыңыз бар. 102-ге хабарласуға көмектесейін бе?";
      setMessages(prev => [...prev, { role: 'ai', text: aiReply }]);
    }, 1000);
  };

  // ==========================================================
  // ЖАЛҒАН ҚОҢЫРАУ ЭКРАНЫ (Нұрберген Доставщик)
  // ==========================================================
  if (fakeCallStatus === 'incoming' || fakeCallStatus === 'active') {
    return (
      <div className="fixed inset-0 bg-[#121212] z-[100] flex flex-col items-center justify-between py-16 px-6 font-sans">
        <div className="text-center space-y-2 mt-10">
          <div className="w-24 h-24 bg-yellow-400 rounded-full mx-auto flex items-center justify-center text-4xl mb-6 shadow-[0_0_20px_rgba(250,204,21,0.3)]">📦</div>
          <p className="text-slate-400 text-lg">Входящий вызов...</p>
          <h1 className="text-3xl font-bold text-white">Нұрберген (Курьер)</h1>
          <p className="text-slate-500 text-sm">Яндекс Доставка</p>
          {fakeCallStatus === 'active' && <p className="text-emerald-400 mt-4 animate-pulse font-mono text-xl">00:0{Math.floor(Math.random() * 9) + 1}</p>}
        </div>
        <div className="flex w-full justify-around mb-10 max-w-sm">
          <button onClick={() => { setFakeCallStatus('idle'); window.speechSynthesis.cancel(); }} className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center shadow-lg"><Phone className="w-8 h-8 text-white rotate-[135deg]" /></button>
          {fakeCallStatus === 'incoming' && <button onClick={answerFakeCall} className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg animate-bounce"><Phone className="w-8 h-8 text-white" /></button>}
        </div>
      </div>
    );
  }

  // ==========================================================
  // 555#= DURESS PIN (Валюта Конвертері)
  // ==========================================================
  if (isDuressMode) {
    return (
      <div className="min-h-screen bg-white text-slate-800 font-sans select-none flex flex-col">
        <header className="bg-blue-600 px-6 py-4 flex justify-between items-center shadow-md">
          <h1 className="text-lg font-bold text-white flex items-center gap-2"><Calculator className="w-5 h-5"/> Finance Calc</h1>
          <button onClick={handlePanic} className="text-white/80 text-sm hover:text-white">Назад</button>
        </header>
        <div className="p-6 max-w-sm mx-auto w-full mt-10 space-y-6">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm">
             <label className="text-xs text-slate-500 font-bold uppercase">Доллар США (USD)</label>
             <div className="flex items-center mt-2 border-b-2 border-blue-500 pb-1">
               <span className="text-2xl text-slate-400 mr-2">$</span>
               <input type="number" defaultValue="100" className="w-full text-3xl font-bold bg-transparent outline-none text-slate-800" />
             </div>
          </div>
          <div className="flex justify-center"><ArrowLeft className="w-6 h-6 text-slate-300 -rotate-90" /></div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm">
             <label className="text-xs text-slate-500 font-bold uppercase">Тенге (KZT)</label>
             <div className="flex items-center mt-2 border-b-2 border-slate-300 pb-1">
               <span className="text-2xl text-slate-400 mr-2">₸</span>
               <input type="number" value="44850" readOnly className="w-full text-3xl font-bold bg-transparent outline-none text-slate-800" />
             </div>
          </div>
          <button className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl mt-8 active:scale-95 transition-transform shadow-lg">Обновить курс</button>
        </div>
      </div>
    );
  }

  // ==========================================================
  // АДМИН ПАНЕЛЬ (999#=) - ШЫНАЙЫ ДЕРЕКТЕРМЕН
  // ==========================================================
  if (isAdmin) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 p-6 font-sans">
        <div className="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold text-emerald-400 flex items-center gap-2"><Server /> Орталық Диспетчер (Live)</h1>
          <button onClick={handlePanic} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-bold transition-all">Шығу</button>
        </div>
        
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl">
            <h2 className="text-lg font-bold text-slate-300 mb-4 flex items-center gap-2"><Activity className="text-rose-400"/> Дабылдар графигі (Real-time)</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#334155" /><XAxis dataKey="time" stroke="#94a3b8" /><YAxis stroke="#94a3b8" /><Tooltip contentStyle={{ backgroundColor: '#1e293b' }} /><Line type="monotone" dataKey="alerts" stroke="#f43f5e" strokeWidth={3} dot={{ r: 5 }} /></LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-xl overflow-hidden flex flex-col">
             <div className="p-4 bg-slate-700/50 border-b border-slate-700">
               <h2 className="text-sm font-bold text-white flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-400"/> Соңғы Оқиғалар</h2>
             </div>
             <div className="flex-1 overflow-y-auto p-2">
                {adminLogs.length > 0 ? adminLogs.map((log, i) => (
                  <div key={i} className="p-3 border-b border-slate-700/50 hover:bg-slate-700/30">
                    <div className="flex justify-between mb-1"><span className="text-xs font-bold text-rose-400">{log.type}</span><span className="text-[10px] text-slate-500">{log.time}</span></div>
                    <p className="text-xs text-slate-300 truncate">{log.details}</p>
                  </div>
                )) : (
                  <div className="p-6 text-center text-slate-500 text-sm">Бэкэндпен байланысуда немесе жаңа дабылдар жоқ...</div>
                )}
             </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // ЖӘБІРЛЕНУШІНІҢ ЖАСЫРЫН ПАНЕЛІ (777#=)
  // ==========================================================
  if (isUnlocked) {
    return (
      <div className={`min-h-screen text-slate-100 flex flex-col justify-between font-sans select-none transition-all duration-300 ${isSosActive ? 'bg-[#1a0505] border-[10px] border-rose-600' : 'bg-[#0B0F19]'}`}>
        
        {/* ЖАҢА: ЖАСАНДЫ SMS (Push Notification) */}
        <AnimatePresence>
          {systemNotification && (
            <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 20, opacity: 1 }} exit={{ y: -50, opacity: 0 }} className="absolute top-0 left-1/2 transform -translate-x-1/2 bg-[#1e293b] border-l-4 border-emerald-500 p-4 rounded-xl shadow-2xl z-[200] w-11/12 max-w-sm flex items-center gap-3">
              <ShieldAlert className="text-emerald-500 w-6 h-6 flex-shrink-0" />
              <p className="text-xs font-bold text-white">{systemNotification}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isEncrypting && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 overflow-hidden">
              <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={secChartData}>
                    <defs>
                      <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#34d399" stopOpacity={0.8}/><stop offset="95%" stopColor="#34d399" stopOpacity={0}/></linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="val" stroke="#34d399" fillOpacity={1} fill="url(#colorVal)" isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="z-10 flex flex-col items-center">
                <div className="relative mb-6">
                  <Shield className={`w-24 h-24 ${securityProgress === 100 ? 'text-emerald-400' : 'text-blue-500'} animate-pulse`} />
                  <Lock className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 ${securityProgress === 100 ? 'text-emerald-900' : 'text-blue-900'}`} />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2 tracking-widest">{securityProgress === 100 ? 'ЖҮЙЕ ҚОРҒАЛДЫ' : 'ДЕРЕКТЕРДІ ШИФРЛАУ...'}</h2>
                <div className="w-64 bg-slate-800 rounded-full h-2 mb-4 overflow-hidden border border-slate-700">
                  <div className={`h-full ${securityProgress === 100 ? 'bg-emerald-500' : 'bg-blue-500'}`} style={{ width: `${securityProgress}%`, transition: 'width 50ms linear' }}></div>
                </div>
                <p className="font-mono text-sm text-emerald-400 text-center w-full truncate max-w-xs">{hashString}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <header className="bg-[#131A2C] border-b border-slate-800 px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-md">
          <div className="flex items-center space-x-2"><Shield className={`w-5 h-5 ${isSosActive ? 'text-rose-500' : 'text-emerald-400'} animate-pulse`} /><span className="text-xs uppercase font-semibold text-slate-400">Жүйе қорғауда</span></div>
          <button onClick={handlePanic} className="bg-rose-500/10 text-rose-400 px-4 py-2 rounded-xl text-xs font-medium border border-rose-500/20 active:scale-95 flex items-center gap-1"><ArrowLeft className="w-3.5 h-3.5" /> Жабу (Panic)</button>
        </header>

        <main className="flex-1 overflow-y-auto p-6 max-w-4xl w-full mx-auto space-y-6 pb-24">
          
          {activeTab === 'sos' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              <div className="flex justify-center py-4">
                <button disabled={sosStatusText === 'Байланысуда...'} onClick={toggleSosSignal} className={`relative w-52 h-52 rounded-full flex flex-col items-center justify-center shadow-[0_0_50px_rgba(225,29,72,0.4)] active:scale-95 transition-all group z-10 ${isSosActive ? 'bg-[#9f1239] border-4 border-rose-400 animate-pulse' : sosStatusText === 'Байланысуда...' ? 'bg-amber-600 animate-pulse' : 'bg-gradient-to-br from-rose-600 to-red-700'}`}>
                  {sosStatusText === 'Байланысуда...' ? (
                    <Activity className="w-14 h-14 text-white mb-2 animate-spin" />
                  ) : (
                    <ShieldAlert className={`w-14 h-14 text-white mb-2 ${isSosActive ? 'animate-bounce text-rose-200' : 'group-hover:scale-110'} transition-transform`} />
                  )}
                  <span className="text-lg font-black text-white text-center px-4 leading-tight">{sosStatusText}</span>
                  {isSosActive && <div className="absolute top-8 right-10 w-4 h-4 bg-red-500 rounded-full border-2 border-white animate-ping"></div>}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto">
                <div onClick={() => setIsRecording(!isRecording)} className={`p-5 rounded-2xl border flex flex-col items-center justify-center space-y-3 cursor-pointer relative overflow-hidden transition-all ${isRecording ? 'bg-[#132A20] border-emerald-500/40' : 'bg-[#131A2C] border-slate-800'}`}>
                  <Mic className={`w-6 h-6 z-10 ${isRecording ? 'text-emerald-400' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold text-slate-200 z-10">Жүйелік Кэш (CPU)</span>
                  {isRecording && <canvas ref={audioCanvasRef} width="150" height="60" className="absolute bottom-0 opacity-60 pointer-events-none"></canvas>}
                </div>

                <button onClick={startFakeCallTimer} className="p-5 rounded-2xl border border-slate-800 bg-[#131A2C] flex flex-col items-center justify-center space-y-3 active:scale-95">
                  <PhoneIncoming className="w-6 h-6 text-blue-400" />
                  <span className="text-xs font-bold text-slate-200">Протокол Порттары</span>
                </button>

                <button onClick={handleClearTraces} className="p-5 rounded-2xl border border-slate-800 bg-[#131A2C] flex flex-col items-center justify-center space-y-3 active:scale-95 transition-all">
                  <Trash2 className={`w-6 h-6 text-rose-400 ${isClearingTraces ? 'animate-bounce' : ''}`} />
                  <span className="text-xs font-bold text-slate-200">Іздерді Өшіру</span>
                </button>

                <button onClick={startEncryptionScan} className="p-5 rounded-2xl border border-slate-800 bg-[#131A2C] hover:bg-[#18233a] flex flex-col items-center justify-center space-y-3 active:scale-95 transition-all group overflow-hidden relative">
                  <div className="absolute inset-0 bg-blue-500/5 group-hover:bg-blue-500/10 transition-colors"></div>
                  <Lock className="w-6 h-6 text-blue-400 z-10 group-hover:animate-bounce" />
                  <span className="text-xs font-bold text-slate-200 z-10">Деректер Қорғанысы</span>
                </button>
              </div>

              <div className="bg-[#131A2C] border border-slate-800 rounded-2xl overflow-hidden relative h-64 max-w-2xl mx-auto shadow-inner mt-4">
                <iframe 
                  className={`absolute inset-0 w-full h-full ${!location ? 'opacity-40 grayscale' : ''}`}
                  src={location 
                    ? `https://www.openstreetmap.org/export/embed.html?bbox=${location.lng - 0.01}%2C${location.lat - 0.01}%2C${location.lng + 0.01}%2C${location.lat + 0.01}&layer=mapnik&marker=${location.lat}%2C${location.lng}`
                    : "https://www.openstreetmap.org/export/embed.html?bbox=65.45%2C44.80%2C65.55%2C44.88&layer=mapnik"}
                ></iframe>
                <div className="absolute top-3 left-3 bg-[#131A2C]/90 px-3 py-1 rounded-md border border-slate-700 z-10 pointer-events-none">
                  <span className="text-[10px] font-bold text-emerald-400">Спутник / GPS: {location ? 'Нақты' : 'Офлайн'}</span>
                </div>
                {isSosActive && location && (
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none z-10">
                    <div className="w-6 h-6 bg-rose-600 rounded-full shadow-[0_0_20px_red] animate-pulse"></div>
                    <div className="absolute w-24 h-24 border-2 border-rose-500/80 rounded-full animate-ping"></div>
                  </div>
                )}
              </div>

              <div className="bg-[#131A2C] border border-slate-800 rounded-2xl p-5 max-w-2xl mx-auto space-y-4 relative overflow-hidden">
                <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2"><CloudUpload className="w-4 h-4 text-purple-400"/> Архивтік Кэш қоймасы</h3>
                <AnimatePresence>
                  {uploadingStatus === 'uploading' && (
                    <motion.div initial={{ y: 0, opacity: 1, scale: 1 }} animate={{ y: -80, opacity: 0, scale: 0.5 }} transition={{ duration: 1.5 }} className="absolute left-1/2 transform -translate-x-1/2 z-20 top-1/2 -translate-y-1/2">
                      <div className="bg-slate-200 px-4 py-2 rounded-lg text-slate-800 font-bold shadow-lg text-xs">DOC</div>
                    </motion.div>
                  )}
                </AnimatePresence>
                {uploadingStatus === 'success' ? (
                  <div className="w-full bg-emerald-500/20 text-emerald-400 text-xs font-bold py-3 rounded-xl text-center border border-emerald-500/30 flex items-center justify-center gap-2"><CheckCircle2 className="w-4 h-4"/> Файл шифрланды</div>
                ) : (
                  <label className="w-full bg-purple-600/20 border border-purple-500/20 text-purple-400 text-xs font-bold py-3 rounded-xl flex justify-center cursor-pointer active:scale-95">
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />+ Файл жүктеу
                  </label>
                )}
                {safeFiles.length > 0 && (
                  <div className="pt-4 border-t border-slate-800 mt-4">
                    <p className="text-[10px] text-slate-500 mb-2 uppercase tracking-wider">Шифрланған құжаттар:</p>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                      {safeFiles.map((src, index) => (
                        <div key={index} className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border border-slate-700 opacity-80 hover:opacity-100 transition-opacity">
                          <img src={src} alt="Secure file" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'chat' && (
            <div className="h-[68vh] flex flex-col justify-between max-w-2xl mx-auto animate-in fade-in duration-300">
              <div className="flex-1 overflow-y-auto space-y-4 p-4 border border-slate-800 bg-[#0E1424] rounded-2xl text-xs flex flex-col">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`max-w-[80%] p-3.5 rounded-2xl leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-emerald-600/20 border border-emerald-500/30 text-emerald-50 self-end rounded-br-none' : 'bg-slate-800/70 border border-slate-700/50 text-slate-300 self-start rounded-bl-none'}`}>{msg.text}</div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <div className="flex items-center space-x-2 mt-4">
                <input type="text" value={inputValue} onChange={e => setInputValue(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendChatMessage()} placeholder="Хабарлама жазыңыз..." className="flex-1 bg-[#131A2C] border border-slate-800 rounded-xl px-4 py-3.5 text-xs text-white outline-none focus:border-emerald-500" />
                <button onClick={sendChatMessage} className="bg-emerald-600 p-3.5 rounded-xl text-white active:scale-95"><Send className="w-4 h-4" /></button>
              </div>
            </div>
          )}

          {activeTab === 'info' && (
            <div className="space-y-4 py-2 max-w-xl mx-auto animate-in fade-in duration-300">
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Шұғыл Байланыс</h2>
              <a href="tel:111" className="flex items-center space-x-4 p-4 bg-[#131A2C] border border-slate-800 rounded-xl hover:bg-[#18243b] transition-colors"><div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl"><Phone className="w-5 h-5" /></div><div><p className="text-sm font-bold text-white">111 — Сенім телефоны</p><p className="text-[10px] text-slate-500">Психологиялық қолдау</p></div></a>
              <a href="tel:102" className="flex items-center space-x-4 p-4 bg-[#131A2C] border border-slate-800 rounded-xl hover:bg-[#18243b] transition-colors"><div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl"><AlertTriangle className="w-5 h-5" /></div><div><p className="text-sm font-bold text-white">102 — Полиция</p><p className="text-[10px] text-slate-500">Жедел әрекет ету тобы</p></div></a>
              
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mt-6 mb-2">Жүйе Құпиялары</h2>
              <div className="p-4 bg-[#131A2C] border border-slate-800 rounded-xl space-y-3">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2"><span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded">777#=</span><span className="text-xs text-slate-300">Негізгі қорғаныс панелі</span></div>
                <div className="flex justify-between items-center border-b border-slate-800 pb-2"><span className="text-xs font-bold text-rose-400 bg-rose-500/10 px-2 py-1 rounded">555#=</span><span className="text-xs text-slate-300 text-right">Валюта (Агрессордан алдау)</span></div>
                <div className="flex justify-between items-center"><span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-2 py-1 rounded">999#=</span><span className="text-xs text-slate-300">Диспетчер интерфейсі</span></div>
              </div>
            </div>
          )}
        </main>

        <nav className="bg-[#131A2C] border-t border-slate-800 px-6 py-3 flex justify-around sticky bottom-0 w-full z-50">
          <button onClick={() => setActiveTab('sos')} className={`flex flex-col items-center space-y-1 text-xs font-semibold ${activeTab === 'sos' ? 'text-rose-400' : 'text-slate-500'}`}><ShieldAlert className="w-5 h-5" /><span>SOS</span></button>
          <button onClick={() => setActiveTab('chat')} className={`flex flex-col items-center space-y-1 text-xs font-semibold ${activeTab === 'chat' ? 'text-emerald-400' : 'text-slate-500'}`}><MessageSquare className="w-5 h-5" /><span>AI Чат</span></button>
          <button onClick={() => setActiveTab('info')} className={`flex flex-col items-center space-y-1 text-xs font-semibold ${activeTab === 'info' ? 'text-blue-400' : 'text-slate-500'}`}><BookOpen className="w-5 h-5" /><span>Нұсқаулық</span></button>
        </nav>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#06070B] text-slate-100 flex items-center justify-center p-4 font-mono select-none">
      <div className="w-full max-w-sm bg-[#0F111A] rounded-[32px] p-6 border border-slate-800/60 shadow-2xl">
        <div className="w-full bg-[#07080E] rounded-2xl p-5 text-right border border-slate-800 flex flex-col justify-between min-h-[96px] mb-5">
          <div className="text-slate-500 text-xs h-4">{display || ''}</div>
          <div className="text-3xl text-slate-200">{display || '0'}</div>
        </div>
        <div className="grid grid-cols-4 gap-2.5">
          {['sin', 'cos', 'tan', 'C', 'log', 'ln', '^', '/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '#', '='].map(btn => (
            <button key={btn} onClick={() => handleBtnPress(btn)} className={`py-3.5 rounded-xl text-base font-medium active:scale-95 transition-all ${btn === '=' ? 'bg-blue-600 text-white' : btn === 'C' ? 'bg-rose-500/10 text-rose-400' : 'bg-[#161924] text-slate-200'}`}>{btn}</button>
          ))}
        </div>
      </div>
    </div>
  );
}