import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkout } from '../contexts/WorkoutContext';
import { useAuth } from '../contexts/AuthContext';
import './Workout.css';

const Workout = () => {
  const [workoutName, setWorkoutName] = useState('');
  const [selectedExercises, setSelectedExercises] = useState([]);
  const [showExerciseSelector, setShowExerciseSelector] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showExerciseForm, setShowExerciseForm] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [exerciseForm, setExerciseForm] = useState({
    sets: 3,
    reps: 10,
    weight: 0,
    restTime: 60
  });
  
  const { 
    currentWorkout, 
    exercises, 
    isWorkoutActive, 
    startWorkout, 
    addExercise, 
    completeWorkout 
  } = useWorkout();
  
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleStartWorkout = async () => {
    if (!workoutName.trim()) {
      alert('Please enter a workout name');
      return;
    }

    const result = await startWorkout(workoutName);
    if (result.success) {
      setShowExerciseSelector(true);
    } else {
      alert(`Failed to start workout: ${result.error}`);
    }
  };

  const handleSelectExercise = (exercise) => {
    setSelectedExercise(exercise);
    setShowExerciseForm(true);
    setShowExerciseSelector(false);
  };

  const handleAddExerciseWithDetails = async () => {
    if (!selectedExercise) return;

    const sets = [];
    for (let i = 0; i < exerciseForm.sets; i++) {
      sets.push({
        reps: exerciseForm.reps,
        weight: exerciseForm.weight,
        restTime: exerciseForm.restTime
      });
    }

    const result = await addExercise(selectedExercise._id, sets);
    if (result.success) {
      setSelectedExercises(prev => [...prev, selectedExercise]);
      alert(`${selectedExercise.name} added to workout with ${exerciseForm.sets} sets of ${exerciseForm.reps} reps!`);
      setShowExerciseForm(false);
      setSelectedExercise(null);
      setExerciseForm({ sets: 3, reps: 10, weight: 0, restTime: 60 });
    } else {
      alert(`Failed to add exercise: ${result.error}`);
    }
  };

  const handleCompleteWorkout = async () => {
    const result = await completeWorkout();
    if (result.success) {
      alert('Workout completed!');
      navigate('/dashboard');
    } else {
      alert(`Failed to complete workout: ${result.error}`);
    }
  };

  console.log('Workout component - exercises:', exercises);
  console.log('Workout component - exercises length:', exercises?.length);
  
  const filteredExercises = exercises?.filter(exercise => {
    const matchesSearch = exercise.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || exercise.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }) || [];

  const categories = ['all', 'strength', 'cardio', 'flexibility', 'balance', 'sports'];

  if (isWorkoutActive && currentWorkout) {
    return (
      <div className="workout-container">
        <div className="workout-header">
          <h1>Active Workout: {currentWorkout.name}</h1>
          <div className="workout-actions">
            <button onClick={() => setShowExerciseSelector(true)} className="add-exercise-btn">
              Add Exercise
            </button>
            <button onClick={handleCompleteWorkout} className="complete-workout-btn">
              Complete Workout
            </button>
          </div>
        </div>

        <div className="workout-content">
          <div className="current-exercises">
            <h2>Current Exercises</h2>
            {currentWorkout.exercises && currentWorkout.exercises.length > 0 ? (
              <div className="exercise-list">
                {currentWorkout.exercises.map((exercise, index) => (
                  <div key={index} className="exercise-item">
                    <h3>{exercise.exerciseId ? exercise.exerciseId.name : 'Exercise'}</h3>
                    <p>Sets: {exercise.sets ? exercise.sets.length : 0}</p>
                    {exercise.sets && exercise.sets[0] && (
                      <p>Reps: {exercise.sets[0].reps} | Weight: {exercise.sets[0].weight}kg | Rest: {exercise.sets[0].restTime}s</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p>No exercises added yet. Click "Add Exercise" to get started!</p>
            )}
          </div>
        </div>

        {showExerciseSelector && (
          <div className="exercise-selector-overlay">
            <div className="exercise-selector">
              <div className="selector-header">
                <h2>Select Exercises</h2>
                <button onClick={() => setShowExerciseSelector(false)} className="close-btn">×</button>
              </div>
              
              <div className="search-filters">
                <input
                  type="text"
                  placeholder="Search exercises..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                <select 
                  value={selectedCategory} 
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="category-select"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="exercise-grid">
                {filteredExercises.map(exercise => (
                  <div key={exercise._id} className="exercise-card">
                    <h3>{exercise.name}</h3>
                    <p className="exercise-category">{exercise.category}</p>
                    <p className="exercise-muscles">{exercise.muscleGroups.join(', ')}</p>
                    <p className="exercise-difficulty">{exercise.difficulty}</p>
                    <button 
                      onClick={() => handleSelectExercise(exercise)}
                      className="add-to-workout-btn"
                    >
                      Select Exercise
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {showExerciseForm && selectedExercise && (
          <div className="exercise-form-overlay">
            <div className="exercise-form">
              <div className="form-header">
                <h2>Configure {selectedExercise.name}</h2>
                <button onClick={() => setShowExerciseForm(false)} className="close-btn">×</button>
              </div>
              
              <div className="form-content">
                <div className="form-group">
                  <label htmlFor="sets">Number of Sets</label>
                  <input
                    type="number"
                    id="sets"
                    value={exerciseForm.sets}
                    onChange={(e) => setExerciseForm(prev => ({ ...prev, sets: parseInt(e.target.value) || 1 }))}
                    min="1"
                    max="10"
                    className="form-input"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="reps">Reps per Set</label>
                  <input
                    type="number"
                    id="reps"
                    value={exerciseForm.reps}
                    onChange={(e) => setExerciseForm(prev => ({ ...prev, reps: parseInt(e.target.value) || 1 }))}
                    min="1"
                    max="100"
                    className="form-input"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="weight">Weight (kg)</label>
                  <input
                    type="number"
                    id="weight"
                    value={exerciseForm.weight}
                    onChange={(e) => setExerciseForm(prev => ({ ...prev, weight: parseFloat(e.target.value) || 0 }))}
                    min="0"
                    step="0.5"
                    className="form-input"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="restTime">Rest Time (seconds)</label>
                  <input
                    type="number"
                    id="restTime"
                    value={exerciseForm.restTime}
                    onChange={(e) => setExerciseForm(prev => ({ ...prev, restTime: parseInt(e.target.value) || 30 }))}
                    min="15"
                    max="300"
                    className="form-input"
                  />
                </div>
                
                <div className="form-actions">
                  <button onClick={() => setShowExerciseForm(false)} className="cancel-btn">
                    Cancel
                  </button>
                  <button onClick={handleAddExerciseWithDetails} className="confirm-btn">
                    Add to Workout
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="workout-container">
      <div className="workout-header">
        <h1>Start a New Workout</h1>
        <button onClick={() => navigate('/dashboard')} className="back-btn">
          Back to Dashboard
        </button>
      </div>

      <div className="workout-setup">
        <div className="workout-form">
          <h2>Workout Details</h2>
          <div className="form-group">
            <label htmlFor="workoutName">Workout Name</label>
            <input
              type="text"
              id="workoutName"
              value={workoutName}
              onChange={(e) => setWorkoutName(e.target.value)}
              placeholder="Enter workout name (e.g., Upper Body, Leg Day)"
              className="workout-name-input"
            />
          </div>
          
          <button onClick={handleStartWorkout} className="start-workout-btn">
            Start Workout
          </button>
        </div>

        <div className="workout-info">
          <h2>How it works</h2>
          <ol>
            <li>Enter a name for your workout</li>
            <li>Click "Start Workout" to begin</li>
            <li>Add exercises from the exercise library</li>
            <li>Configure sets, reps, weight, and rest time</li>
            <li>Track your progress during the workout</li>
            <li>Complete your workout when finished</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default Workout; 