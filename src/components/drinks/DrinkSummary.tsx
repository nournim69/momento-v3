import { DrinkPrefDoc } from '../../types';

interface DrinkSummaryProps {
  prefs: DrinkPrefDoc[];
}

export function DrinkSummary({ prefs }: DrinkSummaryProps) {
  if (prefs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <div className="text-4xl mb-2">🍹</div>
        <p className="text-gray-500 font-medium">No drink preferences yet</p>
        <p className="text-sm text-gray-400 mt-1">Guests haven't picked their drinks yet.</p>
      </div>
    );
  }

  // Aggregate counts
  const counts: Record<string, number> = {};
  for (const pref of prefs) {
    counts[pref.chosenDrink] = (counts[pref.chosenDrink] || 0) + 1;
  }

  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const maxCount = sorted[0]?.[1] ?? 1;

  return (
    <div className="space-y-6">
      {/* Bar chart */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-3">
        <h4 className="text-sm font-bold text-gray-600 uppercase tracking-wider">Drink Popularity</h4>
        {sorted.map(([drink, count]) => (
          <div key={drink} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-gray-700">{drink}</span>
              <span className="text-gray-400">{count} {count === 1 ? 'guest' : 'guests'}</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-400 to-purple-500 rounded-full transition-all duration-700"
                style={{ width: `${(count / maxCount) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Per-guest table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h4 className="text-sm font-bold text-gray-600 uppercase tracking-wider">Guest Choices</h4>
        </div>
        <div className="divide-y divide-gray-50">
          {prefs.map((pref) => (
            <div key={pref.guestUid} className="flex items-center justify-between px-5 py-3">
              <div>
                <p className="text-sm font-medium text-gray-800">{pref.guestName}</p>
                {pref.usedQuiz && (
                  <p className="text-xs text-purple-400">via quiz</p>
                )}
              </div>
              <span className="text-sm text-gray-600 font-medium">{pref.chosenDrink}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
