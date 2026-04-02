import { useState } from 'react';
import clsx from 'clsx';
import { quizQuestions } from '../../data/quizQuestions';
import { defaultDrinks } from '../../data/defaultDrinks';
import { getTopRecommendations, collectTags } from '../../utils/drinkScorer';
import { Drink } from '../../types';
import { DrinkResults } from './DrinkResults';

interface DrinkQuizProps {
  eventId: string;
  onComplete: () => void;
}

export function DrinkQuiz({ eventId, onComplete }: DrinkQuizProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [recommendations, setRecommendations] = useState<Drink[] | null>(null);

  const currentQuestion = quizQuestions[step];
  const progress = ((step) / quizQuestions.length) * 100;

  const handleAnswer = (optionId: string) => {
    const newAnswers = { ...answers, [currentQuestion.id]: optionId };
    setAnswers(newAnswers);

    if (step < quizQuestions.length - 1) {
      setStep(step + 1);
    } else {
      // Quiz complete — compute recommendations
      const tags = collectTags(newAnswers, quizQuestions);
      const recs = getTopRecommendations(tags, defaultDrinks, 3);
      setRecommendations(recs.length > 0 ? recs : defaultDrinks.slice(0, 3));
    }
  };

  if (recommendations) {
    return (
      <DrinkResults
        recommendations={recommendations}
        eventId={eventId}
        quizAnswers={answers}
        onSelect={onComplete}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-gray-400 font-medium">
          <span>Question {step + 1} of {quizQuestions.length}</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-rose-400 to-purple-500 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-5">{currentQuestion.question}</h3>
        <div className="space-y-3">
          {currentQuestion.options.map((option) => (
            <button
              key={option.id}
              onClick={() => handleAnswer(option.id)}
              className={clsx(
                'w-full text-left px-5 py-4 rounded-xl border-2 font-medium text-sm transition-all duration-150',
                answers[currentQuestion.id] === option.id
                  ? 'border-rose-400 bg-rose-50 text-rose-700'
                  : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-rose-300 hover:bg-rose-50'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Back button */}
      {step > 0 && (
        <button
          onClick={() => setStep(step - 1)}
          className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          ← Back
        </button>
      )}
    </div>
  );
}
