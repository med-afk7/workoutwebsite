import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const WorkoutContext = createContext();

export const useWorkout = () => {
  const context = useContext(WorkoutContext);
  if (!context) {
    throw new Error('useWorkout must be used within a WorkoutProvider');
  }
  return context;
};

export const WorkoutProvider = ({ children }) => {
  const [currentWorkout, setCurrentWorkout] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [isWorkoutActive, setIsWorkoutActive] = useState(false);
  const { user } = useAuth();

  // Start a new workout
  const startWorkout = async (name) => {
    try {
      const response = await fetch('http://localhost:5000/api/workouts/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          name: name || `Workout ${new Date().toLocaleDateString()}`,
          userId: user._id || user.id
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to start workout');
      }

      setCurrentWorkout(data.workout);
      setIsWorkoutActive(true);
      return { success: true, workout: data.workout };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // Add exercise to current workout
  const addExercise = async (exerciseId, sets = [{ reps: 10, weight: 0, restTime: 60 }]) => {
    if (!currentWorkout) {
      return { success: false, error: 'No active workout' };
    }

    try {
      const response = await fetch(`http://localhost:5000/api/workouts/${currentWorkout._id}/exercises`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ exerciseId, sets }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to add exercise');
      }

      setCurrentWorkout(data.workout);
      return { success: true, workout: data.workout };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // Complete workout
  const completeWorkout = async () => {
    if (!currentWorkout) {
      return { success: false, error: 'No active workout' };
    }

    try {
      const response = await fetch(`http://localhost:5000/api/workouts/${currentWorkout._id}/complete`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to complete workout');
      }

      setCurrentWorkout(null);
      setIsWorkoutActive(false);
      return { success: true, workout: data.workout };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // Get user's workout history
  const getWorkoutHistory = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/workouts/user/${user._id || user.id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch workout history');
      }

      return { success: true, workouts: data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // Fetch exercises from API
  const fetchExercises = async () => {
    try {
      console.log('Fetching exercises...');
      const response = await fetch('http://localhost:5000/api/exercises');
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch exercises');
      }
      
      console.log('Exercises fetched successfully:', data.length, 'exercises');
      setExercises(data);
      return { success: true, exercises: data };
    } catch (error) {
      console.error('Failed to fetch exercises:', error);
      return { success: false, error: error.message };
    }
  };

  // Load exercises when component mounts
  useEffect(() => {
    console.log('WorkoutContext mounted, fetching exercises...');
    fetchExercises();
  }, []);

  // Debug: Log exercises state changes
  useEffect(() => {
    console.log('Exercises state updated:', exercises);
  }, [exercises]);

  const value = {
    currentWorkout,
    exercises,
    isWorkoutActive,
    startWorkout,
    addExercise,
    completeWorkout,
    getWorkoutHistory,
    setCurrentWorkout,
    setIsWorkoutActive,
    fetchExercises
  };

  return (
    <WorkoutContext.Provider value={value}>
      {children}
    </WorkoutContext.Provider>
  );
}; 