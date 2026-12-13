
import React, {
  useEffect,
  useState,
} from 'react';

import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';

import {
  NavigationContainer,
  DefaultTheme,
} from '@react-navigation/native';

import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

import MyWorkoutScreen from
  './OutputScreen/MyWorkoutScreen';

import AddOrEditWorkoutScreen from
  './OutputScreen/AddOrEditWorkoutScreen';

import WorkoutScreen from
  './OutputScreen/WorkoutScreen';

import {
  getStoredWorkouts,
  saveStoredWorkouts,
} from './Service/Storage';

import {
  isFutureDate,
  getInitialDate,
} from './utils/validation';

const Stack = createNativeStackNavigator();

// Shared application colors.
const COLORS = {
  navy: '#19365A',
  blue: '#2563EB',
  teal: '#0F766E',
  green: '#15803D',
  red: '#B91C1C',
  amber: '#92400E',
  text: '#0F172A',
  muted: '#64748B',
  border: '#CBD5E1',
  background: '#F1F5F9',
  white: '#FFFFFF',
};

// Navigation theme.
const APP_THEME = {
  ...DefaultTheme,

  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.blue,
    background: COLORS.background,
    card: COLORS.navy,
    text: COLORS.text,
    border: COLORS.border,
    notification: COLORS.red,
  },
};

// Display a message on both web and native platforms.
function showMessage(title, message) {
  if (
    Platform.OS === 'web' &&
    typeof window !== 'undefined' &&
    typeof window.alert === 'function'
  ) {
    window.alert(`${title}\n\n${message}`);
    return;
  }

  Alert.alert(title, message);
}

// Check whether a workout is scheduled for a future date.
// getInitialDate supports both current and legacy records.
function isFutureWorkout(workout) {
  return isFutureDate(getInitialDate(workout));
}

export default function App() {
  // Shared workout records and change revision.
  const [workoutState, setWorkoutState] =
    useState({
      workouts: [],
      revision: 0,
    });

  const workouts = workoutState.workouts;

  const [loading, setLoading] =
    useState(true);

  const [storageReady, setStorageReady] =
    useState(false);

  const [loadError, setLoadError] =
    useState('');

  const [saveError, setSaveError] =
    useState('');

  const [saving, setSaving] =
    useState(false);

  const [savedRevision, setSavedRevision] =
    useState(0);

  const [loadRetry, setLoadRetry] =
    useState(0);

  const [saveRetry, setSaveRetry] =
    useState(0);

  const [lastSaved, setLastSaved] =
    useState(null);

  // Load existing workout records.
  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setStorageReady(false);
      setLoadError('');
      setSaveError('');

      try {
        const savedWorkouts =
          await getStoredWorkouts();

        if (!active) {
          return;
        }

        setWorkoutState({
          workouts: savedWorkouts,
          revision: 0,
        });

        setSavedRevision(0);
        setSaving(false);
        setLastSaved(null);

        // Enable saving only after a successful load.
        setStorageReady(true);

      } catch (error) {
        if (!active) {
          return;
        }

        setLoadError(
          error?.message ||
          'Unable to load saved workouts.'
        );

        setStorageReady(false);

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };

  }, [loadRetry]);

  // Automatically save workouts after changes.
  useEffect(() => {
    let active = true;

    // Never save before storage loads successfully.
    if (!storageReady || loading) {
      return;
    }

    // Do not rewrite data immediately after loading.
    if (
      workoutState.revision === savedRevision
    ) {
      return;
    }

    async function saveData() {
      setSaving(true);
      setSaveError('');

      try {
        await saveStoredWorkouts(
          workoutState.workouts
        );

        if (!active) {
          return;
        }

        setSavedRevision(
          workoutState.revision
        );

        setLastSaved(new Date());

      } catch (error) {
        if (active) {
          setSaveError(
            'Unable to save your workout changes. ' +
            'Your changes are still in memory. ' +
            'Please retry before closing or refreshing.'
          );
        }

      } finally {
        if (active) {
          setSaving(false);
        }
      }
    }

    saveData();

    return () => {
      active = false;
    };

  }, [
    workoutState,
    storageReady,
    loading,
    savedRevision,
    saveRetry,
  ]);

  // Add a new workout.
  function addWorkout(workout) {
    setWorkoutState(current => ({
      workouts: [
        workout,
        ...current.workouts,
      ],

      revision: current.revision + 1,
    }));
  }

  // Update an existing workout.
  function updateWorkout(updatedWorkout) {
    setWorkoutState(current => {
      const workoutExists = current.workouts.some(
        workout =>
          String(workout.id) ===
          String(updatedWorkout.id)
      );

      if (!workoutExists) {
        return current;
      }

      return {
        workouts: current.workouts.map(
          workout =>
            String(workout.id) ===
            String(updatedWorkout.id)
              ? updatedWorkout
              : workout
        ),

        revision: current.revision + 1,
      };
    });
  }

  // Delete an existing workout.
  function deleteWorkout(id) {
    setWorkoutState(current => {
      const workoutExists = current.workouts.some(
        workout =>
          String(workout.id) === String(id)
      );

      if (!workoutExists) {
        return current;
      }

      return {
        workouts: current.workouts.filter(
          workout =>
            String(workout.id) !== String(id)
        ),

        revision: current.revision + 1,
      };
    });
  }

  // Toggle workout completion status.
  // Prevent future workouts from being completed.
  function toggleWorkoutCompletion(id) {
    const selectedWorkout = workouts.find(
      workout =>
        String(workout.id) === String(id)
    );

    // Ignore invalid or missing workout IDs.
    if (!selectedWorkout) {
      return;
    }

    // Prevent a future pending workout from being
    // marked as completed.
    if (
      !selectedWorkout.completed &&
      isFutureWorkout(selectedWorkout)
    ) {
      showMessage(
        'Future Workout',
        'A future workout cannot be marked as completed. ' +
        'Please wait until the scheduled workout date ' +
        'or edit the workout date.'
      );

      return;
    }

    // Use a functional state update to protect against
    // stale workout records during rapid interactions.
    setWorkoutState(current => {
      const currentWorkout = current.workouts.find(
        workout =>
          String(workout.id) === String(id)
      );

      if (!currentWorkout) {
        return current;
      }

      // Defensive validation at the state level.
      if (
        !currentWorkout.completed &&
        isFutureWorkout(currentWorkout)
      ) {
        return current;
      }

      return {
        workouts: current.workouts.map(
          workout =>
            String(workout.id) === String(id)
              ? {
                  ...workout,
                  completed: !workout.completed,
                }
              : workout
        ),

        revision: current.revision + 1,
      };
    });
  }

  // Retry reading saved data.
  function retryLoading() {
    setLoadRetry(value => value + 1);
  }

  // Retry saving unsaved data.
  function retrySaving() {
    setSaveRetry(value => value + 1);
  }

  const hasUnsavedChanges =
    workoutState.revision !== savedRevision;

  // Warn browser users before leaving with unsaved data.
  useEffect(() => {
    if (
      Platform.OS !== 'web' ||
      typeof window === 'undefined' ||
      !hasUnsavedChanges
    ) {
      return;
    }

    function handleBeforeUnload(event) {
      event.preventDefault();
      event.returnValue = '';
    }

    window.addEventListener(
      'beforeunload',
      handleBeforeUnload
    );

    return () => {
      window.removeEventListener(
        'beforeunload',
        handleBeforeUnload
      );
    };

  }, [hasUnsavedChanges]);

  // Initial application loading screen.
  if (loading) {
    return (
      <View style={styles.centerScreen}>

        <View style={styles.loadingCard}>

          <Text style={styles.brand}>
            WORKOUT TRACKER
          </Text>

          <ActivityIndicator
            size="large"
            color={COLORS.blue}
            style={styles.loader}
          />

          <Text style={styles.loadingTitle}>
            Loading Workout Tracker
          </Text>

          <Text style={styles.loadingText}>
            Retrieving your saved workouts.
          </Text>

          <Text style={styles.versionText}>
            CS624 Software Engineering
          </Text>

        </View>

      </View>
    );
  }

  // Prevent access to the application when storage
  // fails to initialize.
  if (loadError || !storageReady) {
    return (
      <View style={styles.centerScreen}>

        <View style={styles.errorCard}>

          <Text style={styles.brand}>
            WORKOUT TRACKER
          </Text>

          <Text style={styles.errorTitle}>
            Unable to Load Workouts
          </Text>

          <Text style={styles.errorMessage}>
            {loadError ||
              'Local workout storage is unavailable.'}
          </Text>

          <Text style={styles.loadingText}>
            Your existing saved data has not
            been overwritten by this application.
          </Text>

          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Retry loading workouts"
            style={styles.retryButton}
            onPress={retryLoading}
          >
            <Text style={styles.retryButtonText}>
              Retry Loading
            </Text>
          </TouchableOpacity>

          <Text style={styles.helperText}>
            Check your device or browser storage settings
            if the problem continues.
          </Text>

        </View>

      </View>
    );
  }

  // Determine the current saving status.
  const storageStatus =
    saveError
      ? 'Unsaved Changes'
      : saving
        ? 'Saving Changes...'
        : hasUnsavedChanges
          ? 'Waiting to Save...'
          : 'All Changes Saved';

  const statusColor =
    saveError
      ? COLORS.red
      : saving || hasUnsavedChanges
        ? COLORS.amber
        : COLORS.green;

  return (
    <View style={styles.appContainer}>

      {/* Application storage status */}
      <View
        style={styles.statusBar}
        accessibilityLiveRegion="polite"
      >

        <View style={styles.statusGroup}>

          {saving ? (
            <ActivityIndicator
              size="small"
              color={COLORS.blue}
            />
          ) : (
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: statusColor,
                },
              ]}
            />
          )}

          <Text
            style={[
              styles.statusText,
              { color: statusColor },
            ]}
          >
            {storageStatus}
          </Text>

        </View>

        {lastSaved &&
          !saving &&
          !hasUnsavedChanges &&
          !saveError && (
            <Text style={styles.lastSavedText}>
              Last saved: {
                lastSaved.toLocaleTimeString(
                  [],
                  {
                    hour: '2-digit',
                    minute: '2-digit',
                  }
                )
              }
            </Text>
          )}

        <Text style={styles.localText}>
          Local Storage
        </Text>

      </View>

      {/* Visible storage error banner */}
      {saveError !== '' && (
        <View
          style={styles.errorBanner}
          accessibilityLiveRegion="assertive"
        >

          <View style={styles.errorBannerContent}>

            <Text style={styles.bannerTitle}>
              Storage Error
            </Text>

            <Text style={styles.bannerMessage}>
              {saveError}
            </Text>

          </View>

          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Retry saving workout changes"
            onPress={retrySaving}
            disabled={saving}
            style={[
              styles.bannerButton,
              saving && styles.disabled,
            ]}
          >
            <Text style={styles.bannerButtonText}>
              Retry Save
            </Text>
          </TouchableOpacity>

        </View>
      )}

      {/* Application navigation */}
      <View style={styles.navigationContainer}>

        <NavigationContainer theme={APP_THEME}>

          <Stack.Navigator
            initialRouteName="My Workouts"

            screenOptions={{
              headerStyle: {
                backgroundColor: COLORS.navy,
              },

              headerTintColor: COLORS.white,

              headerTitleStyle: {
                fontWeight: 'bold',
                fontSize: 19,
              },

              contentStyle: {
                backgroundColor: COLORS.background,
              },

              headerShadowVisible: false,
            }}
          >

            {/* My Workouts screen */}
            <Stack.Screen name="My Workouts">
              {props => (
                <MyWorkoutScreen
                  {...props}
                  workouts={workouts}
                  deleteWorkout={deleteWorkout}
                  toggleWorkoutCompletion={
                    toggleWorkoutCompletion
                  }
                />
              )}
            </Stack.Screen>

            {/* Add and Edit Workout screen */}
            <Stack.Screen name="Add/Edit Workout">
              {props => (
                <AddOrEditWorkoutScreen
                  {...props}
                  workouts={workouts}
                  addWorkout={addWorkout}
                  updateWorkout={updateWorkout}
                />
              )}
            </Stack.Screen>

            {/* My Progress screen */}
            <Stack.Screen name="My Progress">
              {props => (
                <WorkoutScreen
                  {...props}
                  workouts={workouts}
                />
              )}
            </Stack.Screen>

          </Stack.Navigator>

        </NavigationContainer>

      </View>

    </View>
  );
}

// Application-level styles.
const styles = StyleSheet.create({

  appContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  navigationContainer: {
    flex: 1,
  },

  centerScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: 24,
  },

  loadingCard: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: COLORS.white,
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  brand: {
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 2,
    color: COLORS.blue,
    textAlign: 'center',
    marginBottom: 24,
  },

  loader: {
    marginVertical: 16,
  },

  loadingTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.navy,
    textAlign: 'center',
    marginBottom: 10,
  },

  loadingText: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.muted,
    textAlign: 'center',
    marginBottom: 10,
  },

  versionText: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 24,
    textAlign: 'center',
  },

  errorCard: {
    width: '100%',
    maxWidth: 500,
    backgroundColor: COLORS.white,
    padding: 28,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },

  errorTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: COLORS.red,
    textAlign: 'center',
    marginBottom: 12,
  },

  errorMessage: {
    fontSize: 15,
    color: COLORS.red,
    textAlign: 'center',
    lineHeight: 23,
    marginBottom: 16,
  },

  retryButton: {
    backgroundColor: COLORS.blue,
    padding: 15,
    borderRadius: 8,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },

  retryButtonText: {
    fontSize: 16,
    color: COLORS.white,
    fontWeight: 'bold',
  },

  helperText: {
    fontSize: 13,
    color: COLORS.muted,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 16,
  },

  statusBar: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
  },

  statusGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },

  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },

  lastSavedText: {
    fontSize: 12,
    color: COLORS.muted,
  },

  localText: {
    fontSize: 12,
    color: COLORS.muted,
    marginLeft: 'auto',
  },

  errorBanner: {
    backgroundColor: '#FEE2E2',
    borderBottomWidth: 1,
    borderColor: '#FCA5A5',
    padding: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
  },

  errorBannerContent: {
    flex: 1,
    minWidth: 200,
  },

  bannerTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.red,
    marginBottom: 4,
  },

  bannerMessage: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.red,
  },

  bannerButton: {
    backgroundColor: COLORS.red,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },

  bannerButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: 'bold',
  },

  disabled: {
    opacity: 0.6,
  },

});
