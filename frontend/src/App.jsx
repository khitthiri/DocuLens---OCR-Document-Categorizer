import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import Navbar from "./components/Navbar.jsx";
import Auth from "./pages/Auth.jsx";
import Scan from "./pages/Scan.jsx";
import Library from "./pages/Library.jsx";
import DocumentDetail from "./pages/DocumentDetail.jsx";

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <div className="min-h-screen grid place-items-center">
        <span className="loading loading-spinner text-primary" />
      </div>
    );
  return user ? children : <Navigate to="/login" replace />;
}

function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/" replace /> : children;
}

function Shell({ children }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<PublicOnly><Auth mode="login" /></PublicOnly>} />
          <Route path="/register" element={<PublicOnly><Auth mode="register" /></PublicOnly>} />
          <Route path="/" element={<Protected><Shell><Scan /></Shell></Protected>} />
          <Route path="/library" element={<Protected><Shell><Library /></Shell></Protected>} />
          <Route path="/document/:id" element={<Protected><Shell><DocumentDetail /></Shell></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
