import {
  calculateProgress,
  calculateWeeklyActivity,
} from '../OutputScreen/WorkoutScreen';

// Sample data: five workouts, three completed.
const workouts = [
  { id: '1', name: 'Squats', category: 'Strength', type: 'reps', sets: 3, reps: 15, duration: 20, date: '2026-12-07', completed: true },
  { id: '2', name: 'Push-ups', category: 'Strength', type: 'reps', sets: 4, reps: 12, duration: 15, date: '2026-12-08', completed: true },
  { id: '3', name: 'Running', category: 'Cardio', type: 'duration', sets: 0, reps: 0, duration: 35, date: '2026-12-09', completed: true },
  { id: '4', name: 'Plank', category: 'Core', type: 'duration', sets: 0, reps: 0, duration: 5, date: '2026-12-10', completed: false },
  { id: '5', name: 'Lunges', category: 'Strength', type: 'reps', sets: 3, reps: 10, duration: 25, date: '2026-12-01', completed: false },
];

describe('calculateProgress', () => {
  const stats = calculateProgress(workouts);

  test('counts total, completed and pending workouts', () => {
    expect(stats.totalWorkouts).toBe(5);
    expect(stats.completedWorkouts).toBe(3);
    expect(stats.pendingWorkouts).toBe(2);
  });

  test('calculates the completion rate', () => {
    expect(stats.completionRate).toBeCloseTo(60);
  });

  test('totals sets, repetitions and minutes', () => {
    expect(stats.totalSets).toBe(10);          // 3 + 4 + 3
    expect(stats.totalRepetitions).toBe(123);  // 45 + 48 + 30
    expect(stats.totalDuration).toBe(100);     // 20 + 15 + 35 + 5 + 25
  });

  test('totals only completed work separately', () => {
    expect(stats.completedSets).toBe(7);
    expect(stats.completedRepetitions).toBe(93);
    expect(stats.completedDuration).toBe(70);
  });

  test('calculates averages', () => {
    expect(stats.averageDuration).toBeCloseTo(20);
    expect(stats.averageCompletedDuration).toBeCloseTo(70 / 3);
  });

  test('an empty list gives zeros, not errors', () => {
    const empty = calculateProgress([]);
    expect(empty.totalWorkouts).toBe(0);
    expect(empty.completionRate).toBe(0);
    expect(empty.averageDuration).toBe(0);
  });

  test('bad stored values are treated as zero', () => {
    const result = calculateProgress([
      { sets: 'abc', reps: -5, duration: null, completed: true },
    ]);
    expect(result.totalSets).toBe(0);
    expect(result.totalRepetitions).toBe(0);
    expect(result.totalDuration).toBe(0);
  });
});

describe('calculateWeeklyActivity', () => {
  // Friday 11 Dec 2026: the week runs Mon 7 Dec to Sun 13 Dec.
  const friday = new Date(2026, 11, 11);

  test('the week starts on Monday and has seven days', () => {
    const week = calculateWeeklyActivity(workouts, friday, 0);
    expect(week.days).toHaveLength(7);
    expect(week.days[0].label).toBe('Mon');
    expect(week.days[0].date).toBe('2026-12-07');
    expect(week.days[6].date).toBe('2026-12-13');
  });

  test('counts only completed workouts in the week', () => {
    const week = calculateWeeklyActivity(workouts, friday, 0);
    expect(week.totalCompleted).toBe(3);   // Plank is pending
    expect(week.totalMinutes).toBe(70);
  });

  test('a negative offset moves to the previous week', () => {
    const lastWeek = calculateWeeklyActivity(workouts, friday, -1);
    expect(lastWeek.days[0].date).toBe('2026-11-30');
    expect(lastWeek.totalCompleted).toBe(0); // Lunges is pending
  });
});
