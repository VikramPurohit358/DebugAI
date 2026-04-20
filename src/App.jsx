import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import SaaSLayout from './components/layout/SaaSLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';

const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const History = lazy(() => import('./pages/History'));
const Settings = lazy(() => import('./pages/Settings'));
const Plans = lazy(() => import('./pages/Plans'));

function App() {
  return (
    <AuthProvider>
      <Router>
        <SaaSLayout>
          <Suspense fallback={
            <div className="rounded-lg border border-terracotta-200 bg-white p-6">
              <div className="h-40 animate-pulse rounded-md bg-terracotta-100"></div>
            </div>
          }>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/history" 
                element={
                  <ProtectedRoute>
                    <History />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/settings" 
                element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                } 
              />
              <Route path="/plans" element={<Plans />} />
            </Routes>
          </Suspense>
        </SaaSLayout>
      </Router>
    </AuthProvider>
  );
}

export default App;
