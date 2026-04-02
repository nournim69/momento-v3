import { QuizQuestion } from '../types';

export const quizQuestions: QuizQuestion[] = [
  {
    id: 'sweetness',
    question: 'Do you prefer sweet or bitter flavors?',
    options: [
      { id: 'sweet', label: 'Sweet & Smooth', tags: ['sweet'] },
      { id: 'bitter', label: 'Bitter & Bold', tags: ['bitter'] },
      { id: 'balanced', label: 'A nice balance', tags: ['sweet', 'bitter'] },
    ],
  },
  {
    id: 'carbonation',
    question: 'How do you feel about fizzy/carbonated drinks?',
    options: [
      { id: 'fizzy', label: 'Love the bubbles!', tags: ['carbonated'] },
      { id: 'still', label: 'Prefer still drinks', tags: ['still'] },
      { id: 'either', label: 'Either is fine', tags: ['carbonated', 'still'] },
    ],
  },
  {
    id: 'strength',
    question: 'How strong do you want your drink?',
    options: [
      { id: 'none', label: 'Non-alcoholic', tags: ['non-alcoholic'] },
      { id: 'light', label: 'Light & easy', tags: ['light'] },
      { id: 'strong', label: 'Strong & spirited', tags: ['strong'] },
    ],
  },
  {
    id: 'flavor',
    question: 'What flavor profile appeals to you most?',
    options: [
      { id: 'fruity', label: 'Fruity & Tropical', tags: ['fruity'] },
      { id: 'herbal', label: 'Herbal & Classic', tags: ['herbal'] },
      { id: 'citrus', label: 'Citrus & Fresh', tags: ['citrus'] },
      { id: 'chocolate', label: 'Rich & Chocolatey', tags: ['chocolate', 'rich'] },
    ],
  },
  {
    id: 'temperature',
    question: 'What temperature do you prefer?',
    options: [
      { id: 'cold', label: 'Ice cold', tags: ['cold'] },
      { id: 'warm', label: 'Warm & cozy', tags: ['warm'] },
      { id: 'any', label: 'No preference', tags: ['cold', 'warm'] },
    ],
  },
  {
    id: 'mood',
    question: "What's your mood tonight?",
    options: [
      { id: 'adventurous', label: 'Adventurous & Bold', tags: ['adventurous', 'strong'] },
      { id: 'relaxed', label: 'Relaxed & Chill', tags: ['relaxed', 'light'] },
      { id: 'festive', label: 'Festive & Fun', tags: ['festive', 'sweet'] },
    ],
  },
];
