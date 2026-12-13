
import {
  exercises,
  exerciseCategories,
  searchExercises,
  findExerciseByName,
  findExerciseById,
} from '../Data/Exercise';

describe('Exercise library integrity', () => {
  // Test 1.
  test('contains at least 30 exercises', () => {
    expect(exercises.length)
      .toBeGreaterThanOrEqual(30);
  });

  // Test 2.
  test('contains unique exercise IDs', () => {
    const ids = exercises.map(
      exercise => exercise.id
    );

    const uniqueIds = new Set(ids);

    expect(uniqueIds.size)
      .toBe(exercises.length);
  });

  // Test 3.
  test('contains valid exercise categories and types', () => {
    expect(exerciseCategories).toEqual(
      expect.arrayContaining([
        'Strength',
        'Cardio',
        'Core',
        'Full Body',
        'Flexibility',
        'Balance',
      ])
    );

    exercises.forEach(exercise => {
      expect(typeof exercise.id)
        .toBe('string');

      expect(typeof exercise.name)
        .toBe('string');

      expect(exercise.name.trim().length)
        .toBeGreaterThan(0);

      expect(exerciseCategories)
        .toContain(exercise.category);

      expect(['reps', 'duration'])
        .toContain(exercise.type);
    });
  });
});

describe('Exercise library search', () => {
  // Test 4.
  test('returns all exercises when search is empty', () => {
    const result = searchExercises('', 'All');

    expect(result).toHaveLength(
      exercises.length
    );
  });

  // Test 5.
  test('supports case-insensitive exercise search', () => {
    const result = searchExercises(
      'RUNNING',
      'All'
    );

    expect(result.length)
      .toBeGreaterThan(0);

    expect(
      result.some(exercise =>
        exercise.name.toLowerCase() === 'running'
      )
    ).toBe(true);
  });

  // Test 6.
  test('filters exercises by category', () => {
    const result = searchExercises(
      '',
      'Strength'
    );

    expect(result.length)
      .toBeGreaterThan(0);

    expect(
      result.every(
        exercise =>
          exercise.category === 'Strength'
      )
    ).toBe(true);

    const combinedResult = searchExercises(
      'Running',
      'Strength'
    );

    expect(combinedResult).toEqual([]);
  });
});

describe('Exercise lookup functionality', () => {
  // Test 7.
  test('finds an exercise by name', () => {
    const result = findExerciseByName(
      'Running'
    );

    expect(result).toBeDefined();
    expect(result.name).toBe('Running');
    expect(result.category).toBe('Cardio');
    expect(result.type).toBe('duration');
  });

  // Test 8.
  test('finds an exercise by ID and handles unknown searches', () => {
    const firstExercise = exercises[0];

    const result = findExerciseById(
      firstExercise.id
    );

    expect(result).toEqual(firstExercise);

    const unknownExercise = searchExercises(
      'nonexistent-exercise-xyz123',
      'All'
    );

    expect(unknownExercise).toEqual([]);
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
