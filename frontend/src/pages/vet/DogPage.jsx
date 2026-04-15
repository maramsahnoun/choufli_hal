import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, RefreshCw } from 'lucide-react';
import MainLayout from '../../layouts/MainLayout';
import VetChat from '../../components/vet/VetChat';
import ImageUpload from '../../components/vet/ImageUpload';
import Spinner from '../../components/ui/Spinner';
import { useSession } from '../../context/SessionContext';
import { selectAnimal } from '../../services/vetService';

const MODULE = 'vet_dog';
const ANIMAL = 'dog';

const DogPage = () => {
  const navigate = useNavigate();
  const { initSession } = useSession();

  const [sessionId, setSessionId] = useState(null);
  const [initLoading, setInitLoading] = useState(true);
  const [initError, setInitError] = useState(null);
  const [imageAnalysis, setImageAnalysis] = useState(null);
  const startedRef = useRef(false);

  const runStartup = () => {
    startedRef.current = true;
    setInitLoading(true);
    setInitError(null);

    initSession(MODULE)
      .then(async (id) => {
        try {
          await selectAnimal({ session_id: id, animal: ANIMAL });
        } catch (_) {}
        setSessionId(id);
      })
      .catch((err) => {
        const detail = err?.response?.data?.detail;
        const status = err?.response?.status;
        const msg = detail ? `${detail} (${status})` : err?.message ?? 'Erreur de connexion au serveur';
        setInitError(msg);
      })
      .finally(() => setInitLoading(false));
  };

  useEffect(() => {
    if (startedRef.current) return;
    runStartup();
  }, []);

  if (initLoading) {
    return (
      <MainLayout>
        <div className="flex h-64 flex-col items-center justify-center gap-3">
          <span className="text-5xl">🐶</span>
          <Spinner size="lg" color="border-blue-600" />
          <p className="text-sm text-gray-500">Demarrage de la session veterinaire...</p>
        </div>
      </MainLayout>
    );
  }

  if (initError) {
    return (
      <MainLayout>
        <div className="mx-auto mt-16 max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-400" />
          <h2 className="mb-2 text-lg font-bold text-gray-900">Session impossible a demarrer</h2>
          <p className="mb-6 rounded-lg bg-red-50 px-4 py-2 font-mono text-sm text-red-600">{initError}</p>
          <p className="mb-6 text-xs text-gray-400">
            Verifiez que le backend tourne sur <code className="rounded bg-gray-100 px-1">localhost:8000</code>
          </p>
          <div className="flex justify-center gap-3">
            <button
              onClick={() => navigate('/vet')}
              className="rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-200"
            >
              Retour
            </button>
            <button
              onClick={() => {
                startedRef.current = false;
                runStartup();
              }}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white transition-colors hover:bg-blue-700"
            >
              <RefreshCw className="h-4 w-4" />
              Reessayer
            </button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="mx-auto max-w-6xl">
        <div className="mb-5 flex items-center gap-3">
          <button
            onClick={() => navigate('/vet')}
            className="rounded-xl p-2 text-gray-500 transition-colors hover:bg-gray-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="text-3xl">🐶</span>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Veterinaire IA - Chien</h1>
            <p className="text-sm text-gray-500">
              Analyse d'image et chat combines pour affiner le diagnostic
            </p>
          </div>
          <span className="ml-auto rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600">
            Session active
          </span>
        </div>

        <div
          className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
          style={{ height: 'calc(100vh - 13rem)' }}
        >
          <div className="grid h-full grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)]">
            <div className="overflow-y-auto border-b border-gray-100 p-6 lg:border-b-0 lg:border-r">
              <ImageUpload
                sessionId={sessionId}
                animal={ANIMAL}
                onAnalysisComplete={setImageAnalysis}
              />
            </div>

            <div className="min-h-0 p-4 lg:p-5">
              <div className="h-full">
                <VetChat
                  sessionId={sessionId}
                  animal={ANIMAL}
                  imageAnalysis={imageAnalysis}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default DogPage;
