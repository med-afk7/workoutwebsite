const express = require('express');
const Exercise = require('../models/Exercise');
const router = express.Router();

// API Ninja configuration
const API_NINJA_KEY = process.env.API_NINJA_KEY;
const API_NINJA_BASE_URL = 'https://api.api-ninjas.com/v1/exercises';

// Get all exercises from API Ninja and store in database
router.get('/sync', async (req, res) => {
  try {
    if (!API_NINJA_KEY) {
      return res.status(500).json({ 
        message: 'API Ninja key not configured',
        error: 'Please set API_NINJA_KEY in your environment variables'
      });
    }
    
    console.log('Syncing exercises from API Ninja...');
    
    // Fetch exercises from API Ninja
    const response = await fetch(API_NINJA_BASE_URL, {
      headers: {
        'X-Api-Key': API_NINJA_KEY
      }
    });

    if (!response.ok) {
      throw new Error(`API Ninja request failed: ${response.status}`);
    }

    const apiExercises = await response.json();
    console.log(`Fetched ${apiExercises.length} exercises from API Ninja`);

    // Clear existing exercises
    await Exercise.deleteMany({});
    console.log('Cleared existing exercises from database');

    // Transform and save exercises
    const exercisesToSave = apiExercises.map(apiExercise => {
      // Map API Ninja fields to our schema
      const exercise = {
        name: apiExercise.name,
        category: mapCategory(apiExercise.type),
        muscleGroups: mapMuscleGroups(apiExercise.muscle),
        equipment: mapEquipment(apiExercise.equipment),
        difficulty: mapDifficulty(apiExercise.difficulty),
        instructions: apiExercise.instructions || 'No instructions available'
      };

      // Clean up undefined values
      Object.keys(exercise).forEach(key => {
        if (exercise[key] === undefined) {
          delete exercise[key];
        }
      });

      return exercise;
    });

    // Save exercises to database
    const savedExercises = await Exercise.insertMany(exercisesToSave);
    console.log(`Successfully saved ${savedExercises.length} exercises to database`);

    res.json({
      message: 'Exercises synced successfully',
      count: savedExercises.length,
      exercises: savedExercises
    });
  } catch (error) {
    console.error('Exercise sync error:', error);
    res.status(500).json({ 
      message: 'Failed to sync exercises',
      error: error.message 
    });
  }
});

// Get all exercises from database
router.get('/', async (req, res) => {
  try {
    const { category, muscle, equipment, difficulty, search } = req.query;
    
    let query = {};
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (muscle) {
      query.muscleGroups = { $in: [muscle] };
    }
    
    if (equipment && equipment !== 'all') {
      query.equipment = equipment;
    }
    
    if (difficulty && difficulty !== 'all') {
      query.difficulty = difficulty;
    }
    
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    
    const exercises = await Exercise.find(query).sort({ name: 1 });
    
    res.json(exercises);
  } catch (error) {
    console.error('Get exercises error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get exercise by ID
router.get('/:id', async (req, res) => {
  try {
    const exercise = await Exercise.findById(req.params.id);
    
    if (!exercise) {
      return res.status(404).json({ message: 'Exercise not found' });
    }
    
    res.json(exercise);
  } catch (error) {
    console.error('Get exercise error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper functions to map API Ninja data to our schema
function mapCategory(apiType) {
  const categoryMap = {
    'strength': 'strength',
    'cardio': 'cardio',
    'stretching': 'flexibility',
    'yoga': 'flexibility',
    'pilates': 'flexibility',
    'sports': 'sports'
  };
  
  return categoryMap[apiType] || 'strength';
}

function mapMuscleGroups(apiMuscle) {
  if (!apiMuscle) return ['full body'];
  
  const muscleMap = {
    'abductors': 'glutes',
    'abs': 'abs',
    'adductors': 'glutes',
    'biceps': 'biceps',
    'calves': 'calves',
    'cardiovascular system': 'full body',
    'delts': 'shoulders',
    'forearms': 'forearms',
    'glutes': 'glutes',
    'hamstrings': 'hamstrings',
    'lats': 'back',
    'levator scapulae': 'back',
    'pectorals': 'chest',
    'quads': 'quads',
    'quadriceps': 'quads',
    'serratus anterior': 'chest',
    'spine': 'back',
    'traps': 'back',
    'triceps': 'triceps',
    'upper back': 'back',
    'core': 'abs',
    'shoulders': 'shoulders',
    'chest': 'chest',
    'back': 'back',
    'arms': 'biceps',
    'legs': 'quads'
  };
  
  const mappedMuscles = apiMuscle.split(',').map(m => m.trim().toLowerCase());
  const result = mappedMuscles.map(m => muscleMap[m] || m).filter(Boolean);
  
  // Filter out any muscle groups that aren't in our schema
  const validMuscleGroups = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms', 'abs', 'obliques', 'quads', 'hamstrings', 'calves', 'glutes', 'full body'];
  const filteredResult = result.filter(m => validMuscleGroups.includes(m));
  
  return filteredResult.length > 0 ? filteredResult : ['full body'];
}

function mapEquipment(apiEquipment) {
  if (!apiEquipment) return 'bodyweight';
  
  const equipmentMap = {
    'barbell': 'barbell',
    'dumbbell': 'dumbbells',
    'dumbbells': 'dumbbells',
    'kettlebell': 'kettlebell',
    'resistance band': 'resistance bands',
    'resistance bands': 'resistance bands',
    'machine': 'machine',
    'cable': 'machine',
    'ez barbell': 'barbell',
    'olympic barbell': 'barbell'
  };
  
  const mapped = equipmentMap[apiEquipment.toLowerCase()];
  return mapped || 'other';
}

function mapDifficulty(apiDifficulty) {
  if (!apiDifficulty) return 'beginner';
  
  const difficultyMap = {
    'beginner': 'beginner',
    'intermediate': 'intermediate',
    'expert': 'advanced'
  };
  
  return difficultyMap[apiDifficulty] || 'beginner';
}

module.exports = router; 