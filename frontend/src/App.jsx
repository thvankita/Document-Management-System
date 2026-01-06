import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import HomePage from './pages/HomePage';
import AdminDashboard from "./pages/AdminDashboard";
import DivisionDashboard from "./pages/DivisionDashboard";
import SecretaryLogin from "./pages/SecretaryLogin";
import DivisionLogin from "./pages/DivisionLogin";
import UploadAndForward from "./pages/UploadAndForward";
import NotAuthorized from "./pages/NotAuthorized";
import PageNotFound from "./pages/PageNotFound";
import ViewHistory from './pages/ViewHistory';
import RepliesPage from './pages/RepliesPage';
import EditDocument from "./pages/EditDocument";
import { ToastContainer } from 'react-toastify';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/" element={<Navigate to="/login-secretary" />} />

        {/* Auth */}
        <Route path="/login-secretary" element={<SecretaryLogin />} />
        <Route path="/login-division" element={<DivisionLogin />} />

        {/* Dashboards */}
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/division-dashboard" element={<DivisionDashboard />} />

        {/* Features */}
        <Route path="/upload-forward" element={<UploadAndForward />} />
        <Route path="/not-authorized" element={<NotAuthorized />} />
        <Route path="/document-history/:docId" element={<ViewHistory />} />
        <Route path="/replies/:docId" element={<RepliesPage />} />
        <Route path="/edit/:id" element={<EditDocument />} />

        {/* Catch-all */}
        <Route path="*" element={<PageNotFound />} />
        
      </Routes>
      <ToastContainer
  toastClassName="toast-middle-center"
  autoClose={3000}
  hideProgressBar={false}
  newestOnTop
  closeOnClick
  pauseOnHover
  draggable
  theme="colored"
/>

    </BrowserRouter>
  );
}


export default App;
