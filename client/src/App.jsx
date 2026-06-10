import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NutritionProvider } from './context/NutritionContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import FoodLog from './pages/FoodLog';
import WeightTracker from './pages/WeightTracker';
import Profile from './pages/Profile';
import Analytics from './pages/Analytics';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading NutriTrack…</p>
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
      </div>
    );
  }
  return !user ? children : <Navigate to="/dashboard" replace />;
}

function AuthedLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Navbar />
        <div className="page-content fade-in">{children}</div>
      </div>
    </div>
  );
}

function AppRoutes() {
  return (
    <NutritionProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login"  element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
        <Route path="/dashboard" element={<PrivateRoute><AuthedLayout><Dashboard /></AuthedLayout></PrivateRoute>} />
        <Route path="/food-log"  element={<PrivateRoute><AuthedLayout><FoodLog /></AuthedLayout></PrivateRoute>} />
        <Route path="/weight"    element={<PrivateRoute><AuthedLayout><WeightTracker /></AuthedLayout></PrivateRoute>} />
        <Route path="/profile"   element={<PrivateRoute><AuthedLayout><Profile /></AuthedLayout></PrivateRoute>} />
        <Route path="/analytics" element={<PrivateRoute><AuthedLayout><Analytics /></AuthedLayout></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </NutritionProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { fontFamily: 'Inter, sans-serif', fontSize: '0.875rem' },
          }}
        />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
