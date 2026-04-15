import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, CameraOff, Smile } from 'lucide-react';
import { processFrame } from '../../services/psyService';

const EMOTION_META = {
  Happy:    { emoji: '😊', color: 'from-yellow-400 to-amber-400',   label: 'Heureux(se)',  text: 'text-yellow-600'  },
  Sad:      { emoji: '😢', color: 'from-blue-400 to-blue-500',      label: 'Triste',       text: 'text-blue-600'    },
  Angry:    { emoji: '😠', color: 'from-red-500 to-red-600',        label: 'En colère',    text: 'text-red-600'     },
  Fear:     { emoji: '😨', color: 'from-purple-500 to-purple-600',  label: 'Apeuré(e)',    text: 'text-purple-600'  },
  Disgust:  { emoji: '🤢', color: 'from-green-500 to-green-600',    label: 'Dégoûté(e)',   text: 'text-green-600'   },
  Surprise: { emoji: '😲', color: 'from-orange-400 to-orange-500',  label: 'Surpris(e)',   text: 'text-orange-600'  },
  Neutral:  { emoji: '😐', color: 'from-gray-400 to-gray-500',      label: 'Neutre',       text: 'text-gray-600'    },
};

const INTERVAL_MS = 1800;

const EmotionWidget = ({ sessionId, onEmotionChange }) => {
  const videoRef  = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef  = useRef(null);

  const [active,   setActive]   = useState(false);
  const [emotion,  setEmotion]  = useState(null);
  const [camError, setCamError] = useState(null);
  const [loading,  setLoading]  = useState(false);

  const captureAndSend = useCallback(async () => {
    const video  = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !sessionId) return;
    canvas.width  = video.videoWidth  || 640;
    canvas.height = video.videoHeight || 480;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        const result = await processFrame({ session_id: sessionId, frameBlob: blob });
        setEmotion(result);
        if (result.has_face && onEmotionChange) onEmotionChange(result);
      } catch { /* ignore individual frame errors */ }
    }, 'image/jpeg', 0.9);
  }, [sessionId, onEmotionChange]);

  const startCamera = useCallback(async () => {
    setCamError(null);
    setLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setActive(true);
      timerRef.current = setInterval(captureAndSend, INTERVAL_MS);
    } catch {
      setCamError("Caméra inaccessible");
    } finally {
      setLoading(false);
    }
  }, [captureAndSend]);

  const stopCamera = useCallback(() => {
    clearInterval(timerRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setActive(false);
    setEmotion(null);
    if (onEmotionChange) onEmotionChange(null);
  }, [onEmotionChange]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const meta = emotion?.has_face ? EMOTION_META[emotion.emotion] : null;
  const pct  = meta ? Math.round(emotion.confidence * 100) : 0;

  return (
    <div className="flex flex-col h-full">

      {/* ── Header ── */}
      <div className="flex shrink-0 items-center gap-3 bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-4">
        <motion.div
          animate={{ boxShadow: ['0 0 0px #fff', '0 0 16px rgba(255,255,255,0.4)', '0 0 0px #fff'] }}
          transition={{ repeat: Infinity, duration: 3 }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/20 backdrop-blur-sm"
        >
          <Smile className="h-5 w-5 text-white" />
        </motion.div>
        <div className="flex-1">
          <p className="text-sm font-bold leading-tight text-white">Analyse émotionnelle</p>
          <p className="mt-0.5 text-xs text-white/70">Détection en temps réel</p>
        </div>
        {active && (
          <motion.div
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ repeat: Infinity, duration: 1.6 }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 border border-white/30"
          >
            <span className="w-1.5 h-1.5 bg-emerald-300 rounded-full" />
            <span className="text-[10px] font-semibold text-white">LIVE</span>
          </motion.div>
        )}
      </div>

      {/* ── Camera preview ── */}
      <div className="px-5 pt-5 pb-3">
        <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-gray-900 shadow-inner">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover transition-opacity duration-500 ${active ? 'opacity-100' : 'opacity-0'}`}
          />
          <canvas ref={canvasRef} className="hidden" />

          {/* Off state */}
          {!active && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/30">
              <CameraOff className="w-10 h-10" />
              <span className="text-xs">Caméra désactivée</span>
            </div>
          )}

          {/* Scanning animation */}
          {active && (
            <motion.div
              animate={{ y: ['0%', '100%', '0%'] }}
              transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
              className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent pointer-events-none"
            />
          )}

          {/* Face overlay badge */}
          <AnimatePresence>
            {meta && (
              <motion.div
                key={emotion.emotion}
                initial={{ opacity: 0, scale: 0.85, y: 8 }}
                animate={{ opacity: 1, scale: 1,    y: 0 }}
                exit={{ opacity: 0, scale: 0.85 }}
                className="absolute bottom-3 left-3 right-3 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-black/55 backdrop-blur-md border border-white/10"
              >
                <span className="text-2xl">{meta.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate">{meta.label}</p>
                  <div className="w-full bg-white/20 rounded-full h-1 mt-1">
                    <motion.div
                      className={`h-1 rounded-full bg-gradient-to-r ${meta.color}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>
                <span className="text-xs font-semibold text-white/80 shrink-0">{pct}%</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* No face message */}
          <AnimatePresence>
            {active && emotion && !emotion.has_face && (
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute bottom-3 left-3 right-3 text-center text-xs text-white/50 bg-black/30 rounded-lg py-1.5"
              >
                Aucun visage détecté — rapprochez-vous
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Emotion detail cards ── */}
      <AnimatePresence>
        {meta && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="px-5 pb-4"
          >
            <div className={`rounded-2xl bg-gradient-to-br ${meta.color} p-px shadow-lg`}>
              <div className="bg-white rounded-2xl px-4 py-3 flex items-center gap-3">
                <span className="text-3xl">{meta.emoji}</span>
                <div className="flex-1">
                  <p className={`text-base font-bold ${meta.text}`}>{meta.label}</p>
                  <p className="text-xs text-gray-400">Confiance : {pct}%</p>
                </div>
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${meta.color} flex items-center justify-center shadow-md`}>
                  <span className="text-lg">{meta.emoji}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Toggle button ── */}
      <div className="mt-auto px-5 pb-5 shrink-0">
        {camError && (
          <p className="text-xs text-red-500 text-center mb-2">{camError}</p>
        )}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={active ? stopCamera : startCamera}
          disabled={loading}
          className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm disabled:opacity-50
            ${active
              ? 'bg-red-50 border border-red-200 text-red-600 hover:bg-red-100'
              : 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-violet-200 hover:opacity-90'
            }`}
        >
          {loading ? (
            <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
              className="w-4 h-4 border-2 border-current border-t-transparent rounded-full inline-block"
            />
          ) : active ? (
            <><CameraOff className="w-4 h-4" /> Désactiver la caméra</>
          ) : (
            <><Camera className="w-4 h-4" /> Activer la caméra</>
          )}
        </motion.button>
      </div>

    </div>
  );
};

export default EmotionWidget;
