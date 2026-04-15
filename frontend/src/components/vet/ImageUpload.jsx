import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Image as ImageIcon, X, Loader, Sparkles } from 'lucide-react';
import Alert from '../ui/Alert';
import DiagnosisResult from './DiagnosisResult';
import { uploadVetImage } from '../../services/vetService';
import { getErrorMessage } from '../../utils/helpers';

const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const ImageUpload = ({ sessionId, animal, onAnalysisComplete }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const isCat = animal === 'cat';

  const handleFile = (selectedFile) => {
    if (!selectedFile) return;
    if (!ACCEPTED_TYPES.includes(selectedFile.type)) {
      setError('Format non supporte. Utilisez JPG, PNG ou WebP.');
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('Image trop volumineuse (max 10 Mo).');
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setResult(null);
    setError('');
    onAnalysisComplete?.(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleAnalyze = async () => {
    if (!file || !sessionId) return;

    setLoading(true);
    setError('');
    try {
      const data = await uploadVetImage({ session_id: sessionId, animal, file });
      const analysisPayload = {
        ...data,
        preview,
        fileName: file.name,
        analyzedAt: Date.now(),
      };

      setResult(data);
      onAnalysisComplete?.(analysisPayload);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError('');
    onAnalysisComplete?.(null);
  };

  return (
    <div className="flex h-full flex-col space-y-4">
      <div className={`-mx-5 -mt-5 mb-4 shrink-0 flex items-center gap-3 px-5 py-4 rounded-t-2xl ${
        isCat ? 'bg-gradient-to-r from-sky-400 to-cyan-400' : 'bg-gradient-to-r from-blue-500 to-sky-600'
      }`}>
        <motion.div
          animate={{ boxShadow: ['0 0 0px #fff', '0 0 14px rgba(255,255,255,0.4)', '0 0 0px #fff'] }}
          transition={{ repeat: Infinity, duration: 3 }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/20 text-xl backdrop-blur-sm"
        >
          {isCat ? '🐱' : '🐶'}
        </motion.div>
        <div className="flex-1">
          <p className="text-sm font-bold leading-tight text-white">Analyse d'image - {isCat ? 'Chat' : 'Chien'}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/70">
            <Sparkles className="h-3 w-3" />
            Diagnostic dermatologique assisté par IA
          </p>
        </div>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <Alert type="error" message={error} onClose={() => setError('')} />
          </motion.div>
        )}
      </AnimatePresence>

      {result ? (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex-1 space-y-3 overflow-y-auto">
          <DiagnosisResult result={result} animal={animal} />
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={reset}
            className="w-full rounded-xl border border-gray-200 py-2.5 text-sm text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-700"
          >
            Analyser une autre image
          </motion.button>
        </motion.div>
      ) : (
        <div className="flex flex-1 flex-col gap-3">
          <motion.div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => !preview && inputRef.current?.click()}
            animate={{
              borderColor: dragging ? (isCat ? '#38bdf8' : '#3b82f6') : (isCat ? '#bae6fd' : '#bfdbfe'),
              backgroundColor: dragging ? (isCat ? 'rgba(186,230,253,0.5)' : 'rgba(219,234,254,0.5)') : 'transparent',
            }}
            className={`flex-1 overflow-hidden rounded-2xl border-2 border-dashed transition-all ${
              !preview ? 'min-h-[220px] cursor-pointer' : 'p-0'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files[0])}
            />

            {preview ? (
              <div className="relative h-full min-h-[220px]">
                <img src={preview} alt="Apercu" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    reset();
                  }}
                  className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5 text-white transition-colors hover:bg-black/80"
                >
                  <X className="h-3.5 w-3.5" />
                </motion.button>
                <div className="absolute bottom-2 left-2 right-2">
                  <p className="truncate text-xs font-medium text-white/90">{file?.name}</p>
                </div>
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 px-4 py-10 text-center">
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                    isCat ? 'border border-sky-100 bg-sky-50' : 'border border-blue-100 bg-blue-50'
                  }`}
                >
                  <ImageIcon className={`h-7 w-7 ${isCat ? 'text-sky-400' : 'text-blue-400'}`} />
                </motion.div>
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    Glissez une photo ou{' '}
                    <span className={`font-semibold ${isCat ? 'text-sky-500' : 'text-blue-500'}`}>
                      parcourir
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-gray-400">JPG, PNG, WebP - Max 10 Mo</p>
                </div>
              </div>
            )}
          </motion.div>

          <AnimatePresence>
            {preview && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} className="shrink-0">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleAnalyze}
                  disabled={loading || !sessionId}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white shadow-lg transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                    isCat ? 'bg-gradient-to-r from-sky-400 to-cyan-400 shadow-sky-200' : 'bg-gradient-to-r from-blue-500 to-sky-500 shadow-blue-200'
                  }`}
                >
                  {loading ? (
                    <>
                      <Loader className="h-4 w-4 animate-spin" /> Analyse en cours...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" /> Analyser l'image et lancer le chat
                    </>
                  )}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
