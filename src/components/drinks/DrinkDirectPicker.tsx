import { useState } from 'react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { useAuth } from '../../context/AuthContext';
import { setDrinkPreference } from '../../lib/firestore';
import { defaultDrinks } from '../../data/defaultDrinks';

interface DrinkDirectPickerProps {
  eventId: string;
  onSelect: () => void;
}

export function DrinkDirectPicker({ eventId, onSelect }: DrinkDirectPickerProps) {
  const { user } = useAuth();
  const [selected, setSelected] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handlePick = async (drinkId: string) => {
    if (!user) return;
    const drink = defaultDrinks.find((d) => d.id === drinkId);
    if (!drink) return;

    setSelected(drinkId);
    setSaving(true);
    try {
      await setDrinkPreference(eventId, {
        guestUid: user.uid,
        guestName: user.displayName || user.email || 'Guest',
        chosenDrink: drink.name,
        usedQuiz: false,
        submittedAt: null as never,
      });
      toast.success(`Enjoy your ${drink.name}! ${drink.emoji}`);
      onSelect();
    } catch {
      toast.error('Failed to save preference.');
      setSelected(null);
    } finally {
      setSaving(false);
    }
  };

  const alcoholic = defaultDrinks.filter((d) => d.category === 'alcoholic');
  const nonAlcoholic = defaultDrinks.filter((d) => d.category === 'non-alcoholic');

  const DrinkGrid = ({ drinks }: { drinks: typeof defaultDrinks }) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {drinks.map((drink) => (
        <button
          key={drink.id}
          onClick={() => handlePick(drink.id)}
          disabled={saving}
          className={clsx(
            'flex flex-col items-center p-4 rounded-2xl border-2 transition-all duration-150 disabled:opacity-60 text-center',
            selected === drink.id
              ? 'border-rose-400 bg-rose-50'
              : 'border-gray-100 bg-white hover:border-rose-300 hover:bg-rose-50 shadow-sm'
          )}
        >
          <span className="text-3xl mb-2">{drink.emoji}</span>
          <span className="text-sm font-semibold text-gray-800 leading-tight">{drink.name}</span>
          <span className="text-xs text-gray-400 mt-1 line-clamp-2">{drink.description}</span>
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Cocktails & Spirits</h4>
        <DrinkGrid drinks={alcoholic} />
      </div>
      <div>
        <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Non-Alcoholic</h4>
        <DrinkGrid drinks={nonAlcoholic} />
      </div>
    </div>
  );
}
