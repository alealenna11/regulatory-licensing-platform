
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Applications from './pages/Applications';
import ApplicationDetails from './pages/ApplicationDetails';
import ReviewQueue from './pages/ReviewQueue';
import OfficerApplicationDetails from './pages/OfficerApplicationDetails';
import AdminApplicationDetails from './pages/AdminApplicationDetails';
import AdminApplications from './pages/AdminApplications';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<Login />} />

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route
            path="/admin/applications"
            element={<AdminApplications />}
          />
          <Route
            path="/admin/applications/:id"
            element={<AdminApplicationDetails />}
          />
        </Route>

        {/* Operator Routes */}
        <Route element={<ProtectedRoute allowedRoles={['OPERATOR']} />}>
          <Route path="/applications" element={<Applications />} />
          <Route
            path="/applications/:id"
            element={<ApplicationDetails />}
          />
        </Route>

        {/* Officer Routes */}
        <Route element={<ProtectedRoute allowedRoles={['OFFICER']} />}>
          <Route path="/review-queue" element={<ReviewQueue />} />
          <Route
            path="/officer/applications/:id"
            element={<OfficerApplicationDetails />}
          />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
