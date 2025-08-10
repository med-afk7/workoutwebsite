# Workout App

A full-stack workout tracking application with React frontend and Express backend.

## Features

### Authentication
- User registration and login
- JWT-based authentication
- Protected routes

### Workout Management
- Start new workouts
- Add exercises to workouts
- Exercise library with categories and muscle groups
- Track workout progress
- Complete workouts

### Exercise Library
- Pre-loaded with common exercises
- Categorized by type (strength, cardio, flexibility, etc.)
- Filter by muscle groups and difficulty
- Search functionality

## Project Structure

```
workout/
├── frontend/          # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── pages/
│   │   └── App.jsx
├── backend/           # Express + MongoDB backend
│   ├── models/
│   ├── routes/
│   └── server.js
└── README.md
```

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with your configuration:
   ```
   MONGODB_URI=mongodb://localhost:27017/workout_app
   JWT_SECRET=your_jwt_secret_key_here
   PORT=5000
   ```

4. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

## How to Use

### Starting a Workout

1. **Login** to your account
2. **Navigate** to the Dashboard
3. **Click** "Start New Workout"
4. **Enter** a workout name (e.g., "Upper Body", "Leg Day")
5. **Click** "Start Workout"

### Adding Exercises

1. **After starting a workout**, click "Add Exercise"
2. **Browse** the exercise library
3. **Filter** by category or search by name
4. **Click** "Add to Workout" on any exercise
5. **Repeat** to add more exercises

### Exercise Categories

- **Strength**: Push-ups, Squats, Pull-ups, etc.
- **Cardio**: Burpees, Mountain Climbers, Jumping Jacks
- **Flexibility**: Stretching exercises
- **Balance**: Balance and stability exercises
- **Sports**: Sport-specific movements

### Completing a Workout

1. **Add all desired exercises**
2. **Click** "Complete Workout"
3. **View** workout summary
4. **Return** to Dashboard

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login

### Workouts
- `POST /api/workouts/start` - Start new workout
- `POST /api/workouts/:id/exercises` - Add exercise to workout
- `GET /api/workouts/:id` - Get workout details
- `GET /api/workouts/user/:userId` - Get user's workout history
- `PATCH /api/workouts/:id/complete` - Complete workout

## Database Models

### User
- Email and password
- Timestamps
- Password hashing with bcrypt

### Exercise
- Name, category, muscle groups
- Equipment and difficulty level
- Instructions and video URL

### Workout
- User reference
- Exercise list with sets
- Start/end times and duration
- Status tracking

## Technologies Used

### Frontend
- React 18
- Vite (build tool)
- React Router (navigation)
- Context API (state management)
- CSS3 with modern design

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT authentication
- bcryptjs for password hashing
- CORS enabled

## Future Enhancements

- Exercise sets and reps tracking
- Workout templates and plans
- Progress charts and analytics
- Social features and sharing
- Mobile app development
- Integration with fitness devices

## Notes

- The app currently uses mock exercise data
- You can add real exercises to the database later
- All workouts are saved to MongoDB
- The UI is designed for desktop use with responsive elements 