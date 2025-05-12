# Problem Solutions Platform

A web application for sharing and exploring problems and solutions. This platform allows users to post problems, submit solutions, and search through existing content.

## Features

- User authentication (sign up, login, logout)
- Problem posting with categories and tags
- Solution submission for problems
- Search and filter functionality
- Responsive design for all devices
- Upvoting/downvoting solutions
- User profiles

## Project Structure

- `/frontend`: React-based frontend application
- `/backend`: Node.js/Express backend API
- `/database`: Database schema and migrations

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB (local or cloud instance)

### Installation

1. Clone the repository
2. Install dependencies for both frontend and backend:
   ```
   cd frontend && npm install
   cd ../backend && npm install
   ```
3. Set up environment variables (see `.env.example` files)
4. Start the development servers:
   ```
   # In the backend directory
   npm run dev
   
   # In the frontend directory
   npm run dev
   ```

## Technologies Used

- **Frontend**: React, React Router, Axios, Tailwind CSS
- **Backend**: Node.js, Express, MongoDB, Mongoose
- **Authentication**: JWT (JSON Web Tokens)