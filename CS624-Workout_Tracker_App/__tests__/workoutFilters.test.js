import {
  getWorkoutSummary,
  searchWorkouts,
  filterByStatus,
  sortWorkouts,
  filterWorkouts,
  DEFAULT_FILTERS,
} from '../utils/workoutFilters';

// Sample workout records.
const workouts = [
  {
    id: '1',
    name: 'Push-ups',
    category: 'Strength',
    type: 'reps',
    sets: 4,
    reps: 15,
    duration: 25,
    date: '2026-12-12',
    notes: 'Upper body training',
    completed: true,
  },
  {
    id: '2',
    name: 'Running',
    category: 'Cardio',
    type: 'duration',
    sets: 0,
    reps: 0,
    duration: 30,
    date: '2026-12-11',
    notes: 'Morning run',
    completed: true,
  },
  {
    id: '3',
    name: 'Squats',
    category: 'Strength',
    type: 'reps',
    sets: 3,
    reps: 12,
    duration: 20,
    date: '2026-12-10',
    notes: 'Leg training',
    completed: false,
  },
  {
    id: '4',
    name: 'Plank',
    category: 'Core',
    type: 'duration',
    sets: 0,
    reps: 0,
    duration: 5,
    date: '2026-12-09',
    notes: 'Core training',
    completed: false,
  },
];

describe('Workout summary calculations', () => {
  // Test 1.
  test('calculates workout summary statistics', () => {
    const result = getWorkoutSummary(workouts);

    expect(result.total).toBe(4);
    expect(result.completed).toBe(2);
    expect(result.pending).toBe(2);
    expect(result.percent).toBe(50);
  });

  // Test 2.
  test('handles an empty workout list', () => {
    const result = getWorkoutSummary([]);

    expect(result.total).toBe(0);
    expect(result.completed).toBe(0);
    expect(result.pending).toBe(0);
    expect(result.percent).toBe(0);
  });
});

describe('Workout search functionality', () => {
  // Test 3.
  test('searches by exercise name', () => {
    const result = searchWorkouts(
      workouts,
      'Push-ups'
    );

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Push-ups');
  });

  // Test 4.
  test('supports case-insensitive searches', () => {
    const result = searchWorkouts(
      workouts,
      'RUNNING'
    );

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Running');
  });

  // Test 5.
  test('searches workouts by category', () => {
    const result = searchWorkouts(
      workouts,
      'Strength'
    );

    expect(result).toHaveLength(2);

    expect(
      result.map(workout => workout.name)
    ).toEqual(
      expect.arrayContaining([
        'Push-ups',
        'Squats',
      ])
    );
  });

  // Test 6.
  test('searches workout notes', () => {
    const result = searchWorkouts(
      workouts,
      'Morning'
    );

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Running');
  });

  // Test 7.
  test('handles multiple search keywords', () => {
    const result = searchWorkouts(
      workouts,
      'Strength Upper'
    );

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Push-ups');
  });

  // Test 8.
  test('returns no results for unmatched searches', () => {
    const result = searchWorkouts(
      workouts,
      'xyz123'
    );

    expect(result).toEqual([]);
  });
});

describe('Workout completion status filters', () => {
  // Test 9.
  test('returns all workouts', () => {
    const result = filterByStatus(
      workouts,
      'all'
    );

    expect(result).toHaveLength(4);
  });

  // Test 10.
  test('returns completed workouts only', () => {
    const result = filterByStatus(
      workouts,
      'completed'
    );

    expect(result).toHaveLength(2);

    expect(
      result.every(
        workout => workout.completed === true
      )
    ).toBe(true);
  });

  // Test 11.
  test('returns pending workouts only', () => {
    const result = filterByStatus(
      workouts,
      'pending'
    );

    expect(result).toHaveLength(2);

    expect(
      result.every(
        workout => workout.completed === false
      )
    ).toBe(true);
  });
});

describe('Workout date sorting', () => {
  // Test 12.
  test('sorts workouts by newest date first', () => {
    const result = sortWorkouts(
      [...workouts].reverse(),
      'newest'
    );

    expect(
      result.map(workout => workout.id)
    ).toEqual([
      '1',
      '2',
      '3',
      '4',
    ]);
  });

  // Test 13.
  test('sorts workouts by oldest date first without mutating original records', () => {
    const originalOrder = workouts.map(
      workout => workout.id
    );

    const result = sortWorkouts(
      workouts,
      'oldest'
    );

    expect(
      result.map(workout => workout.id)
    ).toEqual([
      '4',
      '3',
      '2',
      '1',
    ]);

    expect(
      workouts.map(workout => workout.id)
    ).toEqual(originalOrder);
  });
});

describe('Combined workout filtering', () => {
  // Test 14.
  test('combines search, completion status and sorting', () => {
    const result = filterWorkouts(
      workouts,
      {
        search: 'Strength',
        status: 'completed',
        sort: 'newest',
      }
    );

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Push-ups');
    expect(result[0].completed).toBe(true);

    const sorted = filterWorkouts(
      workouts,
      {
        search: 'Strength',
        status: 'all',
        sort: 'oldest',
      }
    );

    expect(
      sorted.map(workout => workout.name)
    ).toEqual([
      'Squats',
      'Push-ups',
    ]);
  });

  // Test 15.
  test('restores all workouts with default filters', () => {
    const result = filterWorkouts(
      workouts,
      DEFAULT_FILTERS
    );

    expect(result).toHaveLength(4);
    expect(result[0].name).toBe('Push-ups');
    expect(result[3].name).toBe('Plank');
  });
});
