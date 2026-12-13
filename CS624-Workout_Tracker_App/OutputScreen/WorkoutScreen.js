
import React, {
  useState,
  useEffect,
  useRef,
} from 'react';

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import AsyncStorage from
  '@react-native-async-storage/async-storage';

import {
  calculateProgress,
  calculateWeeklyActivity,
  getCategoryBreakdown,
  getTopExercise,
  getWorkoutDate,
  calculateGoalProgress,
} from '../utils/progress';

const GOAL_KEY =
  '@workout_tracker_weekly_goal';

const COLORS = {
  navy: '#19365A',
  blue: '#2563EB',
  teal: '#0F766E',
  green: '#15803D',
  red: '#B91C1C',
  text: '#0F172A',
  muted: '#64748B',
  border: '#CBD5E1',
  background: '#F1F5F9',
  white: '#FFFFFF',
};

// Display a statistic card.
function StatCard({
  title,
  value,
  color = COLORS.blue,
}) {
  return (
    <View style={styles.statCard}>
      <Text
        style={[
          styles.statValue,
          { color },
        ]}
      >
        {value}
      </Text>

      <Text style={styles.statLabel}>
        {title}
      </Text>
    </View>
  );
}

// Reusable progress indicator.
function ProgressBar({
  percent,
  color = COLORS.green,
}) {
  const width = Math.max(
    0,
    Math.min(100, percent)
  );

  return (
    <View
      style={styles.progressTrack}
      accessible
      accessibilityLabel={
        `${percent.toFixed(1)} percent`
      }
    >
      <View
        style={[
          styles.progressFill,
          {
            width: `${width}%`,
            backgroundColor: color,
          },
        ]}
      />
    </View>
  );
}

// Seven-day chart built using React Native Views.
// No additional chart package is required.
function WeeklyChart({ days }) {
  const maximum = Math.max(
    1,
    ...days.map(day => day.minutes)
  );

  return (
    <View style={styles.chart}>
      {days.map(day => {
        const height =
          (day.minutes / maximum) * 130;

        return (
          <View
            key={day.date}
            style={styles.chartColumn}
            accessible
            accessibilityLabel={
              `${day.label}: ${day.minutes} minutes`
            }
          >
            <Text style={styles.chartValue}>
              {Number(
                day.minutes.toFixed(1)
              )}
            </Text>

            <View style={styles.barArea}>
              <View
                style={[
                  styles.chartBar,
                  {
                    height: Math.max(2, height),
                    backgroundColor:
                      day.minutes > 0
                        ? COLORS.blue
                        : '#E2E8F0',
                  },
                ]}
              />
            </View>

            <Text style={styles.chartLabel}>
              {day.label}
            </Text>

            <Text style={styles.chartCount}>
              {day.workouts}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export default function WorkoutScreen({
  workouts = [],
  navigation,
}) {
  const [weeklyGoal, setWeeklyGoal] =
    useState(5);

  const [goalReady, setGoalReady] =
    useState(false);

  const [goalSaving, setGoalSaving] =
    useState(false);

  const [goalError, setGoalError] =
    useState('');

  const [goalRetry, setGoalRetry] =
    useState(0);

  const [weekOffset, setWeekOffset] =
    useState(0);

  const [today, setToday] = useState(
    () => new Date()
  );

  const saveLock = useRef(false);

  // Keep the calendar current while the screen
  // remains open.
  useEffect(() => {
    const timer = setInterval(
      () => setToday(new Date()),
      60000
    );

    return () => clearInterval(timer);
  }, []);

  // Load the saved weekly goal.
  useEffect(() => {
    let active = true;

    async function loadGoal() {
      setGoalReady(false);
      setGoalError('');

      try {
        const stored =
          await AsyncStorage.getItem(
            GOAL_KEY
          );

        const value = Number(stored);

        if (!active) {
          return;
        }

        setWeeklyGoal(
          Number.isInteger(value) &&
            value >= 1 &&
            value <= 7
            ? value
            : 5
        );

        setGoalReady(true);
      } catch (error) {
        if (active) {
          setGoalError(
            'Unable to load the saved weekly goal.'
          );
        }
      }
    }

    loadGoal();

    return () => {
      active = false;
    };
  }, [goalRetry]);

  // Save goals only after a successful load.
  async function changeWeeklyGoal(value) {
    if (
      !goalReady ||
      saveLock.current ||
      !Number.isInteger(value) ||
      value < 1 ||
      value > 7
    ) {
      return;
    }

    saveLock.current = true;
    setGoalSaving(true);
    setGoalError('');

    try {
      await AsyncStorage.setItem(
        GOAL_KEY,
        String(value)
      );

      setWeeklyGoal(value);
    } catch (error) {
      setGoalError(
        'Unable to save the weekly goal. Please try again.'
      );
    } finally {
      saveLock.current = false;
      setGoalSaving(false);
    }
  }

  const stats = calculateProgress(
    workouts
  );

  const currentWeek =
    calculateWeeklyActivity(
      workouts,
      today,
      0
    );

  const selectedWeek =
    calculateWeeklyActivity(
      workouts,
      today,
      weekOffset
    );

  const categories =
    getCategoryBreakdown(workouts);

  const topExercise =
    getTopExercise(workouts);

  const goalProgress = calculateGoalProgress(
  currentWeek.totalCompleted,
  weeklyGoal
);

const goalPercentage =
  goalProgress.percentage;

  const weekStartLabel =
    selectedWeek.start.toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }
    );

  const weekEnd = new Date(
    selectedWeek.start
  );

  weekEnd.setDate(
    weekEnd.getDate() + 6
  );

  const weekEndLabel =
    weekEnd.toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }
    );

  const undatedCompleted = workouts.filter(
    workout =>
      workout.completed === true &&
      !getWorkoutDate(workout)
  ).length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.page}>

        <View style={styles.hero}>
          <Text style={styles.eyebrow}>
            WORKOUT TRACKER
          </Text>

          <Text style={styles.heading}>
            My Progress
          </Text>

          <Text style={styles.subtitle}>
            Track your fitness activity and achievements.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>
          Overall Workout Statistics
        </Text>

        <View style={styles.statsGrid}>

          <StatCard
            title="Total Workouts"
            value={stats.totalWorkouts}
          />

          <StatCard
            title="Completed Workouts"
            value={stats.completedWorkouts}
            color={COLORS.green}
          />

          <StatCard
            title="Pending Workouts"
            value={stats.pendingWorkouts}
            color="#B45309"
          />

          <StatCard
            title="Completion Rate"
            value={
              `${stats.completionRate.toFixed(1)}%`
            }
          />

          <StatCard
            title="Total Logged Duration"
            value={
              `${stats.totalDuration.toFixed(1)} min`
            }
          />

          <StatCard
            title="Completed Duration"
            value={
              `${stats.completedDuration.toFixed(1)} min`
            }
            color={COLORS.green}
          />

        </View>

        <View style={styles.card}>

          <Text style={styles.cardTitle}>
            Overall Completion
          </Text>

          <View style={styles.valueRow}>
            <Text style={styles.bigValue}>
              {stats.completionRate.toFixed(1)}%
            </Text>

            <Text style={styles.helper}>
              {stats.completedWorkouts} of
              {' '}
              {stats.totalWorkouts} workouts
            </Text>
          </View>

          <ProgressBar
            percent={stats.completionRate}
          />

        </View>

        <View style={styles.card}>

          <Text style={styles.cardTitle}>
            Weekly Workout Goal
          </Text>

          <Text style={styles.helper}>
            Current week: Monday through Sunday
          </Text>

          <View style={styles.valueRow}>
            <Text style={styles.bigValue}>
              {currentWeek.totalCompleted}
              {' / '}
              {weeklyGoal}
            </Text>

            <Text style={styles.goalPercent}>
              {goalPercentage.toFixed(1)}%
            </Text>
          </View>

          <ProgressBar
            percent={goalPercentage}
          />

          <Text style={styles.goalMessage}>
            {!goalReady
              ? 'Weekly goal settings are not loaded.'
              : currentWeek.totalCompleted >= weeklyGoal
                ? 'Congratulations! Weekly goal achieved.'
                : `${weeklyGoal -
                    currentWeek.totalCompleted} more workouts to reach your goal.`}
          </Text>

          <Text style={styles.label}>
            Set Weekly Workout Target
          </Text>

          <View style={styles.goalButtons}>
            {[1, 2, 3, 4, 5, 6, 7].map(
              goal => (
                <TouchableOpacity
                  key={goal}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: weeklyGoal === goal,
                    disabled:
                      !goalReady || goalSaving,
                  }}
                  disabled={
                    !goalReady || goalSaving
                  }
                  onPress={() =>
                    changeWeeklyGoal(goal)
                  }
                  style={[
                    styles.goalButton,
                    weeklyGoal === goal &&
                      styles.goalSelected,
                    (!goalReady || goalSaving) &&
                      styles.disabled,
                  ]}
                >
                  <Text
                    style={[
                      styles.goalButtonText,
                      weeklyGoal === goal &&
                        styles.goalSelectedText,
                    ]}
                  >
                    {goal}
                  </Text>
                </TouchableOpacity>
              )
            )}
          </View>

          {goalSaving && (
            <Text style={styles.helper}>
              Saving weekly goal...
            </Text>
          )}

          {goalError !== '' && (
            <View
              style={styles.errorBox}
              accessibilityLiveRegion="polite"
            >
              <Text style={styles.errorText}>
                {goalError}
              </Text>

              {!goalReady && (
                <TouchableOpacity
                  onPress={() =>
                    setGoalRetry(value => value + 1)
                  }
                >
                  <Text style={styles.link}>
                    Retry
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          <Text style={styles.helper}>
            Your weekly target is saved locally
            in your browser or device.
          </Text>

        </View>

        <View style={styles.card}>

          <Text style={styles.cardTitle}>
            Weekly Workout Activity
          </Text>

          <View style={styles.weekNavigation}>

            <TouchableOpacity
              accessibilityRole="button"
              style={styles.weekButton}
              onPress={() =>
                setWeekOffset(value => value - 1)
              }
            >
              <Text style={styles.link}>
                Previous
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              style={styles.weekButton}
              onPress={() => setWeekOffset(0)}
            >
              <Text style={styles.link}>
                This Week
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              disabled={weekOffset === 0}
              style={[
                styles.weekButton,
                weekOffset === 0 &&
                  styles.disabled,
              ]}
              onPress={() =>
                setWeekOffset(value =>
                  Math.min(0, value + 1)
                )
              }
            >
              <Text style={styles.link}>
                Next
              </Text>
            </TouchableOpacity>

          </View>

          <Text style={styles.weekDate}>
            {weekStartLabel}
            {' - '}
            {weekEndLabel}
          </Text>

          <View style={styles.statsGrid}>

            <StatCard
              title="Completed This Selected Week"
              value={selectedWeek.totalCompleted}
              color={COLORS.green}
            />

            <StatCard
              title="Completed Minutes"
              value={
                selectedWeek.totalMinutes.toFixed(1)
              }
            />

          </View>

          <Text style={styles.label}>
            Daily Completed Workout Minutes
          </Text>

          <WeeklyChart
            days={selectedWeek.days}
          />

          <Text style={styles.helper}>
            Values above the bars represent minutes.
            Numbers below the days represent completed
            workout records.
          </Text>

          {selectedWeek.totalCompleted === 0 && (
            <Text style={styles.emptyMessage}>
              No completed workouts for this week.
            </Text>
          )}

          {undatedCompleted > 0 && (
            <Text style={styles.helper}>
              {undatedCompleted} completed record(s)
              have an unreadable date and are excluded
              from weekly statistics.
            </Text>
          )}

        </View>

        <Text style={styles.sectionTitle}>
          Exercise Performance
        </Text>

        <View style={styles.statsGrid}>

          <StatCard
            title="Total Logged Sets"
            value={stats.totalSets}
          />

          <StatCard
            title="Completed Sets"
            value={stats.completedSets}
            color={COLORS.green}
          />

          <StatCard
            title="Total Logged Repetitions"
            value={stats.totalRepetitions}
          />

          <StatCard
            title="Completed Repetitions"
            value={stats.completedRepetitions}
            color={COLORS.green}
          />

          <StatCard
            title="Average Logged Duration"
            value={
              `${stats.averageDuration.toFixed(1)} min`
            }
          />

          <StatCard
            title="Average Completed Duration"
            value={
              `${stats.averageCompletedDuration.toFixed(1)} min`
            }
          />

        </View>

        <View style={styles.card}>

          <Text style={styles.cardTitle}>
            Completed Workouts by Category
          </Text>

          {categories.length === 0 ? (
            <Text style={styles.emptyMessage}>
              Complete a workout to view your
              category breakdown.
            </Text>
          ) : (
            categories.map(category => {
              const percentage =
                stats.completedWorkouts > 0
                  ? (category.count /
                      stats.completedWorkouts) * 100
                  : 0;

              return (
                <View
                  key={category.name}
                  style={styles.categoryItem}
                >
                  <View style={styles.valueRow}>

                    <Text style={styles.categoryName}>
                      {category.name}
                    </Text>

                    <Text style={styles.helper}>
                      {category.count}
                      {' | '}
                      {percentage.toFixed(1)}%
                    </Text>

                  </View>

                  <ProgressBar
                    percent={percentage}
                    color={COLORS.blue}
                  />

                </View>
              );
            })
          )}

        </View>

        <View style={styles.card}>

          <Text style={styles.cardTitle}>
            Most Frequently Completed Exercise
          </Text>

          {topExercise ? (
            <View style={styles.achievement}>
              <Text style={styles.achievementTitle}>
                {topExercise.names.join(', ')}
              </Text>

              <Text style={styles.helper}>
                {topExercise.count} completed
                workout record(s) per listed exercise.
              </Text>
            </View>
          ) : (
            <Text style={styles.emptyMessage}>
              No completed exercises yet.
            </Text>
          )}

        </View>

        <TouchableOpacity
          accessibilityRole="button"
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>
            Back to My Workouts
          </Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          All statistics are calculated from your
          locally saved workout records. Weekly
          activity is grouped by the recorded
          workout date.
        </Text>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    padding: 16,
    paddingBottom: 40,
  },

  page: {
    width: '100%',
    maxWidth: 1000,
    alignSelf: 'center',
  },

  hero: {
    backgroundColor: COLORS.navy,
    borderRadius: 14,
    padding: 24,
    marginBottom: 18,
  },

  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#DBEAFE',
  },

  heading: {
    fontSize: 30,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: 6,
  },

  subtitle: {
    color: '#DBEAFE',
    fontSize: 15,
    marginTop: 6,
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 14,
    marginTop: 8,
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },

  statCard: {
    flexGrow: 1,
    flexBasis: 180,
    minWidth: 130,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },

  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  statLabel: {
    fontSize: 14,
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 7,
  },

  card: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },

  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },

  valueRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },

  bigValue: {
    fontSize: 30,
    fontWeight: 'bold',
    color: COLORS.blue,
  },

  progressTrack: {
    height: 12,
    backgroundColor: '#E2E8F0',
    borderRadius: 8,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    borderRadius: 8,
  },

  goalPercent: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.green,
  },

  goalMessage: {
    fontSize: 15,
    color: COLORS.green,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 8,
  },

  label: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 12,
  },

  goalButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },

  goalButton: {
    flexGrow: 1,
    minWidth: 36,
    minHeight: 44,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },

  goalSelected: {
    backgroundColor: COLORS.blue,
    borderColor: COLORS.blue,
  },

  goalButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },

  goalSelectedText: {
    color: COLORS.white,
  },

  disabled: {
    opacity: 0.45,
  },

  helper: {
    fontSize: 13,
    color: COLORS.muted,
    marginVertical: 5,
  },

  weekNavigation: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },

  weekButton: {
    flex: 1,
    minWidth: 80,
    minHeight: 44,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  weekDate: {
    fontSize: 14,
    color: COLORS.muted,
    textAlign: 'center',
    marginBottom: 16,
  },

  link: {
    color: COLORS.blue,
    fontSize: 14,
    fontWeight: '700',
    marginVertical: 5,
  },

  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 3,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
  },

  chartColumn: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
  },

  chartValue: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },

  barArea: {
    height: 130,
    width: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },

  chartBar: {
    width: '65%',
    maxWidth: 52,
    borderRadius: 5,
  },

  chartLabel: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 8,
    fontWeight: '600',
  },

  chartCount: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 4,
  },

  categoryItem: {
    marginBottom: 18,
  },

  categoryName: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '600',
  },

  achievement: {
    backgroundColor: '#DCFCE7',
    padding: 16,
    borderRadius: 8,
  },

  achievementTitle: {
    fontSize: 22,
    color: COLORS.green,
    fontWeight: 'bold',
  },

  emptyMessage: {
    fontSize: 14,
    color: COLORS.muted,
    textAlign: 'center',
    paddingVertical: 18,
  },

  errorBox: {
    padding: 12,
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    marginBottom: 10,
  },

  errorText: {
    color: COLORS.red,
    fontSize: 14,
    fontWeight: '600',
  },

  backButton: {
    backgroundColor: COLORS.blue,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },

  backText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },

  footer: {
    fontSize: 13,
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 20,
  },
});
