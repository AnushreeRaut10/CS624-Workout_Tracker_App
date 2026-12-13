
import { findExerciseByName } from '../Data/Exercise';

// Days of the week, starting on Monday.
export const DAYS = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
];

// Safely convert stored values into numbers.
export function numericValue(value) {
  const result = Number(value);

  return Number.isFinite(result) &&
    result >= 0
    ? result
    : 0;
}

// Format a date using the local timezone.
export function formatLocalDate(date) {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0');

  const day = String(
    date.getDate()
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

// Support both TP02 and TP03 workout dates.
export function getWorkoutDate(workout) {
  const value = String(workout.date ?? '');

  // Standard TP03 date format.
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(
      `${value}T00:00:00`
    );

    if (
      Number.isFinite(date.getTime()) &&
      formatLocalDate(date) === value
    ) {
      return date;
    }

    return null;
  }

  // Support legacy timestamp-based workout IDs.
  const timestamp = /^(\d{13})-/.exec(
    String(workout.id ?? '')
  );

  if (timestamp) {
    const date = new Date(
      Number(timestamp[1])
    );

    if (Number.isFinite(date.getTime())) {
      return date;
    }
  }

  // Support older date formats.
  const date = new Date(value);

  return Number.isFinite(date.getTime())
    ? date
    : null;
}

// Get Monday of the selected week.
export function getWeekStart(
  referenceDate = new Date(),
  weekOffset = 0
) {
  const date = new Date(referenceDate);

  date.setHours(0, 0, 0, 0);

  const day = date.getDay();

  date.setDate(
    date.getDate() -
      ((day + 6) % 7) +
      weekOffset * 7
  );

  return date;
}

// Generate seven calendar days.
export function getWeekDays(start) {
  return DAYS.map((label, index) => {
    const date = new Date(start);

    date.setDate(
      start.getDate() + index
    );

    return {
      label,
      date: formatLocalDate(date),
      minutes: 0,
      workouts: 0,
    };
  });
}

// Calculate overall workout statistics.
export function calculateProgress(
  workouts = []
) {
  const completed = workouts.filter(
    workout => workout.completed === true
  );

  const totalWorkouts = workouts.length;

  const completedWorkouts =
    completed.length;

  const pendingWorkouts =
    totalWorkouts - completedWorkouts;

  const completionRate =
    totalWorkouts > 0
      ? (completedWorkouts /
          totalWorkouts) * 100
      : 0;

  const totalSets = workouts.reduce(
    (sum, workout) =>
      sum + numericValue(workout.sets),
    0
  );

  const totalRepetitions = workouts.reduce(
    (sum, workout) =>
      sum +
      numericValue(workout.sets) *
        numericValue(workout.reps),
    0
  );

  const totalDuration = workouts.reduce(
    (sum, workout) =>
      sum + numericValue(workout.duration),
    0
  );

  const completedSets = completed.reduce(
    (sum, workout) =>
      sum + numericValue(workout.sets),
    0
  );

  const completedRepetitions =
    completed.reduce(
      (sum, workout) =>
        sum +
        numericValue(workout.sets) *
          numericValue(workout.reps),
      0
    );

  const completedDuration =
    completed.reduce(
      (sum, workout) =>
        sum + numericValue(workout.duration),
      0
    );

  const averageDuration =
    totalWorkouts > 0
      ? totalDuration / totalWorkouts
      : 0;

  const averageCompletedDuration =
    completedWorkouts > 0
      ? completedDuration /
        completedWorkouts
      : 0;

  return {
    totalWorkouts,
    completedWorkouts,
    pendingWorkouts,
    completionRate,
    totalSets,
    totalRepetitions,
    totalDuration,
    completedSets,
    completedRepetitions,
    completedDuration,
    averageDuration,
    averageCompletedDuration,
  };
}

// Retrieve workouts from the selected week.
export function getWeeklyWorkouts(
  workouts = [],
  referenceDate = new Date(),
  weekOffset = 0
) {
  const start = getWeekStart(
    referenceDate,
    weekOffset
  );

  const end = new Date(start);

  end.setDate(start.getDate() + 7);

  return workouts.filter(workout => {
    const date = getWorkoutDate(workout);

    return (
      date !== null &&
      date >= start &&
      date < end
    );
  });
}

// Calculate completed activity for the selected week.
export function calculateWeeklyActivity(
  workouts = [],
  referenceDate = new Date(),
  weekOffset = 0
) {
  const start = getWeekStart(
    referenceDate,
    weekOffset
  );

  const days = getWeekDays(start);

  const weeklyWorkouts = getWeeklyWorkouts(
    workouts,
    referenceDate,
    weekOffset
  );

  weeklyWorkouts.forEach(workout => {
    if (workout.completed !== true) {
      return;
    }

    const workoutDate =
      getWorkoutDate(workout);

    if (!workoutDate) {
      return;
    }

    const dateString =
      formatLocalDate(workoutDate);

    const matchingDay = days.find(
      day => day.date === dateString
    );

    if (matchingDay) {
      matchingDay.minutes +=
        numericValue(workout.duration);

      matchingDay.workouts += 1;
    }
  });

  const totalCompleted = days.reduce(
    (sum, day) => sum + day.workouts,
    0
  );

  const totalMinutes = days.reduce(
    (sum, day) => sum + day.minutes,
    0
  );

  return {
    start,
    days,
    totalCompleted,
    totalMinutes,
  };
}

// Calculate completed workouts by category.
export function getCategoryBreakdown(
  workouts = []
) {
  const categories = new Map();

  workouts.forEach(workout => {
    if (workout.completed !== true) {
      return;
    }

    const category =
      workout.category ||
      findExerciseByName(workout.name)
        ?.category ||
      'Other';

    categories.set(
      category,
      (categories.get(category) || 0) + 1
    );
  });

  return Array.from(categories.entries())
    .map(([name, count]) => ({
      name,
      count,
    }))
    .sort(
      (a, b) =>
        b.count - a.count ||
        a.name.localeCompare(b.name)
    );
}

// Find the most frequently completed exercise.
export function getTopExercise(
  workouts = []
) {
  const exercises = new Map();

  workouts.forEach(workout => {
    if (workout.completed !== true) {
      return;
    }

    const name = String(
      workout.name ?? ''
    ).trim();

    if (!name) {
      return;
    }

    const key = name.toLowerCase();

    const previous = exercises.get(key);

    exercises.set(key, {
      name: previous?.name ?? name,
      count: (previous?.count ?? 0) + 1,
    });
  });

  const ranked = Array.from(
    exercises.values()
  ).sort(
    (a, b) =>
      b.count - a.count ||
      a.name.localeCompare(b.name)
  );

  if (ranked.length === 0) {
    return null;
  }

  const highest = ranked[0].count;

  return {
    count: highest,

    names: ranked
      .filter(item => item.count === highest)
      .map(item => item.name),
  };
}

// Calculate weekly goal achievement.
export function calculateGoalProgress(
  completedWorkouts,
  weeklyGoal = 5
) {
  const completed =
    numericValue(completedWorkouts);

  const goal =
    Number.isInteger(weeklyGoal) &&
    weeklyGoal >= 1 &&
    weeklyGoal <= 7
      ? weeklyGoal
      : 5;

  const percentage =
    (completed / goal) * 100;

  const remaining = Math.max(
    0,
    goal - completed
  );

  return {
    completed,
    goal,
    percentage,
    remaining,
    achieved: completed >= goal,

    progressBarPercentage: Math.min(
      100,
      percentage
    ),
  };
}
