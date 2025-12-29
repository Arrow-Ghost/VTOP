# VTOP Frontend

React application with Vite, Redux Toolkit, and Tailwind CSS.

## Environment Variables

Required environment variables:

- `VITE_API_URL`: Backend API URL (default: http://localhost:5000/api)

## Scripts

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run preview`: Preview production build
- `npm run lint`: Run ESLint

## Project Structure

```
frontend/
├── src/
│   ├── components/  # Reusable components
│   ├── pages/       # Page components (by role)
│   ├── store/       # Redux store and slices
│   ├── utils/       # Utility functions
│   ├── App.jsx      # Main app component
│   └── main.jsx     # Entry point
├── index.html       # HTML template
└── vite.config.js   # Vite configuration
```

## Features

- **Dark Theme UI**: Modern dark theme inspired by VTOP
- **Role-Based Routing**: Different dashboards for each role
- **State Management**: Redux Toolkit for global state
- **Real-time Updates**: Automatic token refresh
- **Responsive Design**: Works on desktop and tablet
- **Data Visualization**: Charts for attendance and marks
- **File Upload**: Course content management
- **Animations**: Smooth transitions with Framer Motion

## Building for Production

```bash
npm run build
```

Output will be in the `dist` directory. Serve with any static file server.

## Development

The dev server runs on `http://localhost:5173` by default.

Hot module replacement (HMR) is enabled for fast development.

