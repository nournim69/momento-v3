import { useState } from 'react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { useAuth } from '../../context/AuthContext';
import { setDrinkPreference } from '../../lib/firestore';
import { Drink } from '../../types';

interface DrinkResultsProps {
  recommendations: Drink[];
  eventId: string;
  quizAnswers: Record<string, string>;
  onSelect: () => void;
}

export function DrinkResults({ recommendations, eventId, quizAnswers, onSelect }: DrinkResultsProps) {
  const { user } = useAuth();
  const [selected, setSelected] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSelect = async (drink: Drink) => {
    if (!user) return;
    setSelected(drink.id);
    setSaving(true);
    try {
      await setDrinkPreference(eventId, {
        guestUid: user.uid,
        guestName: user.displayName || user.email || 'Guest',
        chosenDrink: drink.name,
        usedQuiz: true,
        quizAnswers,
        submittedAt: null as never,
      });
      toast.success(`Great choice! Enjoy your ${drink.name} 🥂`);
      onSelect();
    } catch {
      toast.error('Failed to save preference.');
      setSelected(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="text-center">
        <div className="text-4xl mb-2">🎉</div>
        <h3 className="text-xl font-bold text-gray-800">Your perfect drinks</h3>
        <p className="text-gray-400 text-sm mt-1">Based on your taste preferences, we recommend:</p>
      </div>

      <div className="space-y-3">
        {recommendations.map((drink, i) => (
          <button
            key={drink.id}
            onClick={() => handleSelect(drink)}
            disabled={saving}
            className={clsx(
              'w-full text-left p-4 rounded-2xl border-2 transition-all duration-150 disabled:opacity-60',
              selected === drink.id
                ? 'border-rose-400 bg-rose-50'
                : 'border-gray-200 bg-white hover:border-rose-300 hover:bg-rose-50'
            )}
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-gradient-to-br from-rose-50 to-purple-50 text-2xl flex-shrink-0">
                {drink.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  {i === 0 && (
                    <span className="text-xs font-bold text-amber-500 bg-amber-50 px-2 py-0.5 rounded-full">
                      Top Pick
                    </span>
                  )}
                  <span className="font-bold text-gray-800">{drink.name}</span>
                </div>
                <p className="text-sm text-gray-400 mt-0.5 line-clamp-2">{drink.description}</p>
              </div>
              {selected === drink.id && saving && (
                <svg className="animate-spin w-5 h-5 text-rose-400 flex-shrink-0" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
