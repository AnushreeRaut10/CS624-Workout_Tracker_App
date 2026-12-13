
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
  });
});
