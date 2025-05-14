import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, CssBaseline } from '@mui/material';
import { useAuth } from './contexts/AuthContext';

// Layout Components
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';

// Page Components
import HomePage from './pages/HomePage';
import ProblemListPage from './pages/ProblemListPage';
import ProblemDetailPage from './pages/ProblemDetailPage';
import CreateProblemPage from './pages/CreateProblemPage';
import CreateSolutionPage from './pages/CreateSolutionPage';
import EditProblemPage from './pages/EditProblemPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';
import ResourcesPage from './pages/ResourcesPage';
import AdminResourcesPage from './pages/AdminResourcesPage';
import EmailTemplatesPage from './pages/EmailTemplatesPage';
import DashboardPage from './pages/DashboardPage';
import KnowledgeBasePage from './pages/KnowledgeBasePage';
import KnowledgeArticleDetailPage from './pages/KnowledgeArticleDetailPage';
import KnowledgeArticleEditorPage from './pages/KnowledgeArticleEditorPage';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Admin Protected Route Component
const AdminRoute = ({ children }) => {
  const { isAuthenticated, currentUser } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (!currentUser || currentUser.role !== 'admin') {
    return <Navigate to="/resources" replace />;
  }
  
  return children;
};

function App() {
  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      minHeight: '100vh',
      bgcolor: (theme) => theme.palette.mode === 'light' ? '#f9fafc' : '#121212'
    }}>
      <CssBaseline />
      <Header />
      <Box 
        component="main" 
        sx={{ 
          flexGrow: 1, 
          width: '100%',
          pb: { xs: 8, sm: 10 },
          pt: { xs: 2, sm: 3 }
        }}
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/problems" element={<ProblemListPage />} />
          <Route path="/problems/:id" element={<ProblemDetailPage />} />
          <Route 
            path="/problems/create" 
            element={
              <ProtectedRoute>
                <CreateProblemPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/problems/:id/edit" 
            element={
              <ProtectedRoute>
                <EditProblemPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/problems/:id/solutions/create" 
            element={
              <ProtectedRoute>
                <CreateSolutionPage />
              </ProtectedRoute>
            } 
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } 
          />
          <Route path="/resources" element={<ResourcesPage />} />
          <Route 
            path="/resources/admin" 
            element={
              <AdminRoute>
                <AdminResourcesPage />
              </AdminRoute>
            } 
          />
          <Route path="/email-templates" element={
            <ProtectedRoute>
              <EmailTemplatesPage />
            </ProtectedRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          } />
          <Route path="/knowledge-base" element={<KnowledgeBasePage />} />
          <Route path="/knowledge-base/article/:id" element={<KnowledgeArticleDetailPage />} />
          <Route path="/knowledge-base/create" element={
            <ProtectedRoute>
              <KnowledgeArticleEditorPage />
            </ProtectedRoute>
          } />
          <Route path="/knowledge-base/edit/:id" element={
            <ProtectedRoute>
              <KnowledgeArticleEditorPage />
            </ProtectedRoute>
          } />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Box>
      <Footer />
    </Box>
  );
}

export default App;