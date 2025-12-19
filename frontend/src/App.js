import { useState, useEffect, createContext, useContext } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { Toaster, toast } from "sonner";

// Pages
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import NotesPage from "./pages/NotesPage";
import PYQsPage from "./pages/PYQsPage";
import VideosPage from "./pages/VideosPage";
import HelpdeskPage from "./pages/HelpdeskPage";
import FacultyPage from "./pages/FacultyPage";
import ClassGroupsPage from "./pages/ClassGroupsPage";
import BlogsPage from "./pages/BlogsPage";
import SectionSwapPage from "./pages/SectionSwapPage";
import PlacementPage from "./pages/PlacementPage";
import SocialLinksPage from "./pages/SocialLinksPage";
import AdminPage from "./pages/AdminPage";
import Layout from "./components/Layout";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

// Auth Context
export const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

// Auth Provider
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const res = await axios.get(`${API}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setUser(res.data);
        } catch (err) {
          localStorage.removeItem("token");
          setToken(null);
        }
      }
      setLoading(false);
    };
    initAuth();
  }, [token]);

  const login = async (email, password) => {
    const res = await axios.post(`${API}/auth/login`, { email, password });
    localStorage.setItem("token", res.data.access_token);
    setToken(res.data.access_token);
    setUser(res.data.user);
    return res.data;
  };

  const register = async (email, password, name) => {
    const res = await axios.post(`${API}/auth/register`, { email, password, name });
    localStorage.setItem("token", res.data.access_token);
    setToken(res.data.access_token);
    setUser(res.data.user);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    if (token) {
      const res = await axios.get(`${API}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(res.data);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// Protected Route
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Toaster richColors position="top-right" />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          {/* Protected Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Layout><Dashboard /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/notes" element={
            <ProtectedRoute>
              <Layout><NotesPage /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/pyqs" element={
            <ProtectedRoute>
              <Layout><PYQsPage /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/videos" element={
            <ProtectedRoute>
              <Layout><VideosPage /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/helpdesk" element={
            <ProtectedRoute>
              <Layout><HelpdeskPage /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/faculty" element={
            <ProtectedRoute>
              <Layout><FacultyPage /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/class-groups" element={
            <ProtectedRoute>
              <Layout><ClassGroupsPage /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/blogs" element={
            <ProtectedRoute>
              <Layout><BlogsPage /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/section-swap" element={
            <ProtectedRoute>
              <Layout><SectionSwapPage /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/placement" element={
            <ProtectedRoute>
              <Layout><PlacementPage /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/social-links" element={
            <ProtectedRoute>
              <Layout><SocialLinksPage /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute adminOnly>
              <Layout><AdminPage /></Layout>
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
