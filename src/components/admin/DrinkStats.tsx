import { useDrinkPrefs } from '../../hooks/useDrinkPrefs';
import { Spinner } from '../ui/Spinner';
import { DrinkSummary } from '../drinks/DrinkSummary';

interface DrinkStatsProps {
  eventId: string;
}

export function DrinkStats({ eventId }: DrinkStatsProps) {
  const { prefs, loading } = useDrinkPrefs(eventId);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-gray-700">
          Drink Preferences
          <span className="ml-2 text-sm font-normal text-gray-400">({prefs.length} responses)</span>
        </h3>
      </div>
      <DrinkSummary prefs={prefs} />
    </div>
  );
}
