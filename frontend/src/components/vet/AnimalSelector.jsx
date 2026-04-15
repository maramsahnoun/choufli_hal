import { useNavigate } from 'react-router-dom';

const animals = [
  {
    id: 'cat',
    label: 'Chat',
    emoji: '🐱',
    description: 'Analyse dermatologique, conseils et traitements pour félins',
    color: 'from-orange-50 to-amber-50',
    border: 'border-orange-200 hover:border-orange-400',
    badge: 'bg-orange-100 text-orange-700',
    path: '/vet/cat',
  },
  {
    id: 'dog',
    label: 'Chien',
    emoji: '🐶',
    description: 'Analyse dermatologique, conseils et traitements pour canins',
    color: 'from-blue-50 to-sky-50',
    border: 'border-blue-200 hover:border-blue-400',
    badge: 'bg-blue-100 text-blue-700',
    path: '/vet/dog',
  },
];

const AnimalSelector = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="text-5xl mb-3">🏥</div>
        <h2 className="text-2xl font-bold text-gray-900">Vétérinaire IA</h2>
        <p className="text-gray-500 mt-2">Sélectionnez votre animal pour commencer la consultation</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {animals.map((animal) => (
          <button
            key={animal.id}
            onClick={() => navigate(animal.path)}
            className={`
              group text-left bg-gradient-to-br ${animal.color}
              border-2 ${animal.border} rounded-2xl p-6
              transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5
              focus:outline-none focus:ring-4 focus:ring-blue-200
            `}
          >
            <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-200">
              {animal.emoji}
            </div>
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-xl font-bold text-gray-900">{animal.label}</h3>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${animal.badge}`}>
                Disponible
              </span>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">{animal.description}</p>

            <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-gray-700 group-hover:gap-3 transition-all">
              Consulter
              <span>→</span>
            </div>
          </button>
        ))}
      </div>

      <p className="text-center text-xs text-gray-400 mt-6">
        Les diagnostics IA sont indicatifs — consultez toujours un vétérinaire professionnel
      </p>
    </div>
  );
};

export default AnimalSelector;
