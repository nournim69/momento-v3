import { Drink } from '../types';

export function scoreDrinks(
  selectedTags: string[],
  drinks: Drink[]
): Drink[] {
  const scored = drinks.map(drink => {
    const matchCount = drink.tags.filter(tag => selectedTags.includes(tag)).length;
    return { drink, score: matchCount };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.filter(s => s.score > 0).map(s => s.drink);
}

export function getTopRecommendations(
  selectedTags: string[],
  drinks: Drink[],
  count: number = 3
): Drink[] {
  const ranked = scoreDrinks(selectedTags, drinks);
  return ranked.slice(0, count);
}

export function collectTags(answers: Record<string, string>, questions: { id: string; options: { id: string; tags: string[] }[] }[]): string[] {
  const tags: string[] = [];
  for (const question of questions) {
    const answerId = answers[question.id];
    if (answerId) {
      const option = question.options.find(o => o.id === answerId);
      if (option) {
        tags.push(...option.tags);
      }
    }
  }
  return [...new Set(tags)];
}
