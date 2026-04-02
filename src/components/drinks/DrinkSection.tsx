import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getGuestDrinkPreference } from '../../lib/firestore';
import { DrinkPrefDoc } from '../../types';
import { Spinner } from '../ui/Spinner';
import { DrinkQuiz } from './DrinkQuiz';
import { DrinkDirectPicker } from './DrinkDirectPicker';
import clsx from 'clsx';

interface DrinkSectionProps {
  eventId: string;
}

type Mode = 'loading' | 'choose' | 'quiz' | 'picker' | 'saved';

export default function DrinkSection({ eventId }: DrinkSectionProps) {
  const { user } = useAuth();
  const [mode, setMode] = useState<Mode>('loading');
  const [savedPref, setSavedPref] = useState<DrinkPrefDoc | null>(null);

  useEffect(() => {
    if (!user) return;
    getGuestDrinkPreference(eventId, user.uid)
      .then((pref) => {
        if (pref) {
          setSavedPref(pref);
          setMode('saved');
        } else {
          setMode('choose');
        }
      })
      .catch(() => setMode('choose'));
  }, [eventId, user]);

  const handleComplete = () => {
    if (!user) return;
    getGuestDrinkPreference(eventId, user.uid).then((pref) => {
      if (pref) {
        setSavedPref(pref);
        setMode('saved');
      } else {
        setMode('saved');
      }
    });
  };

  if (mode === 'loading') {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="md" />
      </div>
    );
  }

  if (mode === 'saved') {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-5xl mb-4">&#127866;</div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">Your drink is set!</h3>
        {savedPref && (
          <div className="mt-2 mb-4">
            <div className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-rose-50 to-purple-50 border border-rose-200 rounded-2xl">
              <span className="text-2xl">&#127864;</span>
              <span className="text-lg font-semibold text-gray-800">{savedPref.chosenDrink}</span>
            </div>
            <p className="text-gray-400 text-sm mt-2">
              {savedPref.usedQuiz ? 'Recommended via taste quiz' : 'Picked from the menu'}
            </p>
          </div>
        )}
        <button
          onClick={() => setMode('choose')}
          className="mt-4 text-sm text-rose-500 hover:text-rose-600 font-medium transition-colors underline underline-offset-2"
        >
          Change my drink
        </button>
      </div>
    );
  }

  if (mode === 'quiz') {
    return (
      <div>
        <button
          onClick={() => setMode('choose')}
          className="mb-4 text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          &larr; Back
        </button>
        <DrinkQuiz eventId={eventId} onComplete={handleComplete} />
      </div>
    );
  }

  if (mode === 'picker') {
    return (
      <div>
        <button
          onClick={() => setMode('choose')}
          className="mb-4 text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          &larr; Back
        </button>
        <DrinkDirectPicker eventId={eventId} onSelect={handleComplete} />
      </div>
    );
  }

  // 'choose' mode
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">&#127865;</div>
        <h3 className="text-xl font-bold text-gray-800">What would you like to drink?</h3>
        <p className="text-gray-400 text-sm mt-1">Take the quiz for a personalised recommendation or browse all options.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          onClick={() => setMode('quiz')}
          className={clsx(
            'flex flex-col items-center p-6 rounded-2xl border-2 border-purple-200 bg-purple-50',
            'hover:border-purple-400 hover:bg-purple-100 transition-all duration-200 text-center'
          )}
        >
          <span className="text-4xl mb-3">&#129514;</span>
          <span className="font-bold text-purple-800 text-base">Take the Quiz</span>
          <span className="text-purple-500 text-sm mt-1">Answer a few questions to find your perfect match</span>
        </button>

        <button
          onClick={() => setMode('picker')}
          className={clsx(
            'flex flex-col items-center p-6 rounded-2xl border-2 border-rose-200 bg-rose-50',
            'hover:border-rose-400 hover:bg-rose-100 transition-all duration-200 text-center'
          )}
        >
          <span className="text-4xl mb-3">&#127864;</span>
          <span className="font-bold text-rose-800 text-base">Browse All Drinks</span>
          <span className="text-rose-500 text-sm mt-1">Pick directly from the full drinks menu</span>
        </button>
      </div>
    </div>
  );
}
