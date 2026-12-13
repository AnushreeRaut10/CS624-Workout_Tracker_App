import {
  exercises,
  exerciseCategories,
  searchExercises,
  findExerciseByName,
  findExerciseById,
} from '../Data/Exercise';

describe('Exercise library', () => {
  test('contains 30 exercises', () => {
    expect(exercises).toHaveLength(30);
  });

  test('every exercise has a unique id', () => {
    const ids = exercises.map(exercise => exercise.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('every exercise uses a known category and type', () => {
    exercises.forEach(exercise => {
      expect(exerciseCategories).toContain(exercise.category);
      expect(['reps', 'duration']).toContain(exercise.type);
    });
  });
});

describe('searchExercises', () => {
  test('an empty search returns the whole library', () => {
    expect(searchExercises('')).toHaveLength(exercises.length);
  });

  test('finds an exercise by part of its name, ignoring case', () => {
    const names = searchExercises('SQU').map(e => e.name);
    expect(names).toContain('Squats');
  });

  test('filters by category', () => {
    const results = searchExercises('', 'Cardio');
    expect(results.length).toBeGreaterThan(0);
    results.forEach(exercise =>
      expect(exercise.category).toBe('Cardio')
    );
  });

  test('every word in the search must match', () => {
    const results = searchExercises('cardio duration');
    results.forEach(exercise => {
      expect(exercise.category).toBe('Cardio');
      expect(exercise.type).toBe('duration');
    });
  });

  test('returns an empty list when nothing matches', () => {
    expect(searchExercises('xyz-not-an-exercise')).toEqual([]);
  });
});

describe('find helpers', () => {
  test('findExerciseByName ignores case and spaces', () => {
    expect(findExerciseByName('  push-ups ')?.name).toBe('Push-ups');
  });

  test('findExerciseByName returns undefined for unknown names', () => {
    expect(findExerciseByName('Underwater Basket Weaving')).toBeUndefined();
  });

  test('findExerciseById accepts a number or a string', () => {
    expect(findExerciseById(1)?.name).toBe('Push-ups');
    expect(findExerciseById('1')?.name).toBe('Push-ups');
  });
});
