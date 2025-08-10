import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useWorkout } from '../contexts/WorkoutContext';
import { useState } from 'react';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const { isWorkoutActive, currentWorkout, fetchExercises } = useWorkout();
  const navigate = useNavigate();
  const [isSyncing, setIsSyncing] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleStartWorkout = () => {
    navigate('/workout');
  };

  const handleContinueWorkout = () => {
    navigate('/workout');
  };

  const handleSyncExercises = async () => {
    setIsSyncing(true);
    try {
      const response = await fetch('http://localhost:5000/api/exercises/sync');
      const data = await response.json();
      
      if (response.ok) {
        alert(`Successfully synced ${data.count} exercises from API Ninja!`);
        // Refresh exercises in context
        await fetchExercises();
      } else {
        alert(`Failed to sync exercises: ${data.message}`);
      }
    } catch (error) {
      alert(`Error syncing exercises: ${error.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.email}! 💪</h1>
        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </div>

      <div className="dashboard-content">
        {isWorkoutActive && currentWorkout ? (
          <div className="active-workout-card">
            <h2>🔥 Active Workout</h2>
            <p><strong>Current Workout:</strong> {currentWorkout.name}</p>
            <p><strong>Started:</strong> {new Date(currentWorkout.startTime).toLocaleTimeString()}</p>
            <p><strong>Exercises:</strong> {currentWorkout.exercises?.length || 0}</p>
            <button onClick={handleContinueWorkout} className="continue-workout-btn">
              Continue Workout
            </button>
          </div>
        ) : (
          <div className="start-workout-card">
            <h2>🚀 Ready to Work Out?</h2>
            <p>Start a new workout session and track your progress!</p>
            <button onClick={handleStartWorkout} className="start-workout-btn">
              Start New Workout
            </button>
          </div>
        )}

        <div className="dashboard-stats">
          <div className="stat-card">
            <h3>📊 Quick Stats</h3>
            <ul>
              <li>Total Workouts: Coming soon...</li>
              <li>This Week: Coming soon...</li>
              <li>Favorite Exercise: Coming soon...</li>
            </ul>
          </div>

          <div className="stat-card">
            <h3>🎯 Quick Actions</h3>
            <ul>
              <li onClick={() => navigate('/workout')} className="action-item">
                💪 Start Workout
              </li>
              <li onClick={handleSyncExercises} className="action-item">
                🔄 {isSyncing ? 'Syncing...' : 'Sync Exercises'}
              </li>
              <li className="action-item">
                📝 View History (Coming soon)
              </li>
              <li className="action-item">
                ⚙️ Settings (Coming soon)
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 