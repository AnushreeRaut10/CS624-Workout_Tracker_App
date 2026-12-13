import {
  calculateProgress,
  calculateWeeklyActivity,
  calculateGoalProgress,
  getWeeklyWorkouts,
  getCategoryBreakdown,
  getTopExercise,
} from '../utils/progress';

const workouts = [
  {
    id: '1',
    name: 'Push-ups',
    category: 'Strength',
    type: 'reps',
    sets: 4,
    reps: 15,
    duration: 25,
    date: '2026-12-07',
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
    date: '2026-12-09',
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
    date: '2026-12-11',
    completed: false,
  },
];

describe('Overall workout progress', () => {
  test('calculates total workout count', () => {
    expect(calculateProgress(workouts).totalWorkouts)
      .toBe(3);
  });

  test('calculates completed workout count', () => {
    expect(calculateProgress(workouts).completedWorkouts)
      .toBe(2);
  });

  test('calculates pending workout count', () => {
    expect(calculateProgress(workouts).pendingWorkouts)
      .toBe(1);
  });

  test('calculates completion percentage', () => {
    expect(calculateProgress(workouts).completionRate)
      .toBeCloseTo(66.67, 2);
  });

  test('calculates total workout duration', () => {
    expect(calculateProgress(workouts).totalDuration)
      .toBe(75);
  });

  test('calculates completed duration only', () => {
    expect(calculateProgress(workouts).completedDuration)
      .toBe(55);
  });

  test('calculates total sets', () => {
    expect(calculateProgress(workouts).totalSets)
      .toBe(7);
  });

  test('calculates total repetitions', () => {
    expect(calculateProgress(workouts).totalRepetitions)
      .toBe(96);
  });

  test('calculates completed repetitions', () => {
    expect(calculateProgress(workouts).completedRepetitions)
      .toBe(60);
  });

  test('calculates average workout duration', () => {
    expect(calculateProgress(workouts).averageDuration)
      .toBe(25);
  });

  test('calculates average completed duration', () => {
    expect(calculateProgress(workouts).averageCompletedDuration)
      .toBe(27.5);
  });

  test('handles an empty workout list', () => {
    const result = calculateProgress([]);

    expect(result.totalWorkouts).toBe(0);
    expect(result.completedWorkouts).toBe(0);
    expect(result.pendingWorkouts).toBe(0);
    expect(result.completionRate).toBe(0);
    expect(result.totalDuration).toBe(0);
    expect(result.completedDuration).toBe(0);
    expect(result.averageDuration).toBe(0);
  });
});

describe('Weekly workout activity', () => {
  const referenceDate = new Date(
    2026, 11, 12, 12, 0, 0
  );

  test('retrieves workouts in the selected week', () => {
    expect(getWeeklyWorkouts(workouts, referenceDate))
      .toHaveLength(3);
  });

  test('calculates completed weekly workouts', () => {
    const result = calculateWeeklyActivity(
      workouts,
      referenceDate
    );

    expect(result.totalCompleted).toBe(2);
  });

  test('calculates completed weekly minutes', () => {
    const result = calculateWeeklyActivity(
      workouts,
      referenceDate
    );

    expect(result.totalMinutes).toBe(55);
  });

  test('generates seven calendar days', () => {
    const result = calculateWeeklyActivity(
      workouts,
      referenceDate
    );

    expect(result.days).toHaveLength(7);
    expect(result.days[0].label).toBe('Mon');
    expect(result.days[6].label).toBe('Sun');
  });

  test('places workout minutes on correct days', () => {
    const result = calculateWeeklyActivity(
      workouts,
      referenceDate
    );

    expect(result.days[0].minutes).toBe(25);
    expect(result.days[2].minutes).toBe(30);
    expect(result.days[4].minutes).toBe(0);
  });

  test('handles a previous week without workouts', () => {
    const result = calculateWeeklyActivity(
      workouts,
      referenceDate,
      -1
    );

    expect(result.totalCompleted).toBe(0);
    expect(result.totalMinutes).toBe(0);
  });
});

describe('Weekly workout goals', () => {
  test('calculates weekly goal percentage', () => {
    const result = calculateGoalProgress(2, 5);

    expect(result.percentage).toBe(40);
    expect(result.remaining).toBe(3);
    expect(result.achieved).toBe(false);
  });

  test('detects an achieved goal', () => {
    const result = calculateGoalProgress(5, 5);

    expect(result.percentage).toBe(100);
    expect(result.remaining).toBe(0);
    expect(result.achieved).toBe(true);
  });

  test('handles exceeded weekly goals', () => {
    const result = calculateGoalProgress(7, 5);

    expect(result.percentage).toBe(140);
    expect(result.progressBarPercentage).toBe(100);
    expect(result.achieved).toBe(true);
  });

  test('handles invalid goal values', () => {
    const result = calculateGoalProgress(2, 0);

    expect(result.goal).toBe(5);
    expect(result.percentage).toBe(40);
  });
});

describe('Exercise performance', () => {
  test('groups completed workouts by category', () => {
    const result = getCategoryBreakdown(workouts);

    expect(result).toHaveLength(2);

    expect(result).toEqual(
      expect.arrayContaining([
        { name: 'Strength', count: 1 },
        { name: 'Cardio', count: 1 },
      ])
    );
  });

  test('identifies tied top exercises', () => {
    const result = getTopExercise(workouts);

    expect(result.count).toBe(1);

    expect(result.names).toEqual(
      expect.arrayContaining([
        'Push-ups',
        'Running',
      ])
    );
  });

  test('handles no completed exercises', () => {
    expect(getTopExercise([])).toBeNull();
  });
});
