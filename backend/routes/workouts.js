const express = require('express');
const Workout = require('../models/Workout');
const Exercise = require('../models/Exercise');
const router = express.Router();

// Middleware to verify JWT token (you can add this later)
// const auth = require('../middleware/auth');

// Start a new workout
router.post('/start', async (req, res) => {
  try {
    const { name, userId } = req.body;
    
    const workout = new Workout({
      userId,
      name: name || `Workout ${new Date().toLocaleDateString()}`,
      status: 'in-progress'
    });
    
    await workout.save();
    
    res.status(201).json({
      message: 'Workout started successfully',
      workout
    });
  } catch (error) {
    console.error('Start workout error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add exercise to workout
router.post('/:workoutId/exercises', async (req, res) => {
  try {
    const { workoutId } = req.params;
    const { exerciseId, sets } = req.body;
    
    const workout = await Workout.findById(workoutId);
    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }
    
    // Add exercise to workout
    workout.exercises.push({
      exerciseId,
      sets: sets || [{ reps: 10, weight: 0, restTime: 60 }]
    });
    
    await workout.save();
    
    res.json({
      message: 'Exercise added to workout',
      workout
    });
  } catch (error) {
    console.error('Add exercise error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get workout by ID
router.get('/:workoutId', async (req, res) => {
  try {
    const { workoutId } = req.params;
    
    const workout = await Workout.findById(workoutId)
      .populate('exercises.exerciseId')
      .populate('userId', 'email');
    
    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }
    
    res.json(workout);
  } catch (error) {
    console.error('Get workout error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's workouts
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const workouts = await Workout.find({ userId })
      .populate('exercises.exerciseId', 'name category muscleGroups')
      .sort({ startTime: -1 });
    
    res.json(workouts);
  } catch (error) {
    console.error('Get user workouts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Complete workout
router.patch('/:workoutId/complete', async (req, res) => {
  try {
    const { workoutId } = req.params;
    
    const workout = await Workout.findById(workoutId);
    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }
    
    workout.status = 'completed';
    workout.endTime = new Date();
    workout.totalDuration = Math.round((workout.endTime - workout.startTime) / 1000 / 60);
    
    await workout.save();
    
    res.json({
      message: 'Workout completed',
      workout
    });
  } catch (error) {
    console.error('Complete workout error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 