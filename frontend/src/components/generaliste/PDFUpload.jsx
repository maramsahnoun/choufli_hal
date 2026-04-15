import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, CheckCircle, X, Loader, Stethoscope, Sparkles } from 'lucide-react';
import Alert from '../ui/Alert';
import { uploadPDF } from '../../services/generalisteService';
import { getErrorMessage } from '../../utils/helpers';

const PDFUpload = ({ sessionId }) => {
  const [file, setFile]       = useState(null);
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const handleFile = (f) => {
    if (!f) return;
    if (f.type !== 'application/pdf') { setError('Seuls les fichiers PDF sont acceptés.'); return; }
    if (f.size > 10 * 1024 * 1024)   { setError('Fichier trop volumineux (max 10 Mo).'); return; }
    setFile(f);
    setResult(null);
    setError('');
  };

  const handleDrop = (e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); };

  const handleUpload = async () => {
    if (!file || !sessionId) return;
    setLoading(true);
    setError('');
    try {
      const data = await uploadPDF({ session_id: sessionId, file });
      setResult(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setFile(null); setResult(null); setError(''); };

  return (
    <div className="flex flex-col h-full">

      {/* ── Header — même style que VetChat/ChatInterface ── */}
      <div className="px-5 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center gap-3 shrink-0 rounded-t-2xl">
        <motion.div
          animate={{ boxShadow: ['0 0 0px #fff','0 0 14px rgba(255,255,255,0.4)','0 0 0px #fff'] }}
          transition={{ repeat: Infinity, duration: 3 }}
          className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0 border border-white/30"
        >
          <Stethoscope className="w-5 h-5 text-white" />
        </motion.div>
        <div className="flex-1">
          <p className="text-sm font-bold text-white leading-tight">Analyse de documents PDF</p>
          <p className="text-xs text-white/70 flex items-center gap-1.5 mt-0.5">
            <Sparkles className="w-3 h-3" />
            Ordonnance · Résultats d'analyses · Compte-rendu
          </p>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex-1 flex flex-col gap-4 p-5 overflow-y-auto">

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Alert type="error" message={error} onClose={() => setError('')} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Result ── */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span className="text-sm font-bold text-emerald-800">Document analysé</span>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                    onClick={reset}
                    className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-white/60 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </motion.button>
                </div>
                <p className="text-xs text-gray-500">
                  <span className="font-semibold text-gray-700">Fichier :</span> {result.filename}
                </p>
                {result.analysis && (
                  <div className="p-3 bg-white rounded-xl border border-emerald-100">
                    <p className="text-xs font-semibold text-gray-700 mb-1.5">Analyse IA :</p>
                    <p className="text-xs text-gray-600 leading-relaxed">{result.analysis}</p>
                  </div>
                )}
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={reset}
                className="w-full py-2.5 text-xs text-gray-500 hover:text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
              >
                Analyser un autre document
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Drop zone ── */}
        {!result && (
          <div className="flex flex-col gap-3 flex-1">
            <motion.div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              animate={{
                borderColor: dragging ? '#3b82f6' : '#bfdbfe',
                backgroundColor: dragging ? 'rgba(219,234,254,0.5)' : 'rgba(255,255,255,0.6)',
              }}
              className="border-2 border-dashed rounded-2xl overflow-hidden transition-all cursor-pointer flex-1 min-h-[180px]"
            >
              <input
                ref={inputRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => handleFile(e.target.files[0])}
              />

              <div className="flex flex-col items-center justify-center h-full gap-3 py-10 px-4 text-center">
                {file ? (
                  <>
                    <motion.div
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      className="w-14 h-14 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center"
                    >
                      <FileText className="w-7 h-7 text-blue-600" />
                    </motion.div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{file.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{(file.size / 1024).toFixed(1)} Ko</p>
                    </div>
                  </>
                ) : (
                  <>
                    <motion.div
                      animate={{ y: [0, -4, 0] }}
                      transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
                      className="w-14 h-14 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center"
                    >
                      <Upload className="w-7 h-7 text-blue-400" />
                    </motion.div>
                    <div>
                      <p className="text-sm text-gray-700 font-medium">
                        Glissez votre PDF ou{' '}
                        <span className="text-blue-600 font-semibold">parcourir</span>
                      </p>
                      <p className="text-xs text-gray-400 mt-1">PDF uniquement · Max 10 Mo</p>
                    </div>
                  </>
                )}
              </div>
            </motion.div>

            {/* ── Analyze button ── */}
            <AnimatePresence>
              {file && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  className="flex gap-2 shrink-0"
                >
                  <motion.button
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                    onClick={handleUpload}
                    disabled={loading || !sessionId}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading
                      ? <><Loader className="w-4 h-4 animate-spin" /> Analyse en cours…</>
                      : <><Upload className="w-4 h-4" /> Analyser le document</>
                    }
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
                    onClick={reset}
                    className="p-3 border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default PDFUpload;
