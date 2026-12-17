import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Chat } from '../pages/Chat';
import { Fein } from '../pages/Fein';
import { Home } from '../pages/Home';
import { Inbox } from '../pages/Inbox';
import { Landing } from '../pages/Landing';
import { Login } from '../pages/Login';
import { LostFoundFeed } from '../pages/LostFoundFeed';
import { LostFoundPost } from '../pages/LostFoundPost';
import { LostFoundSearch } from '../pages/LostFoundSearch';
import { MaintenanceReport } from '../pages/MaintenanceReport';
import { MyReports } from '../pages/MyReports';
import { Register } from '../pages/Register';
import { StaffMaintenance } from '../pages/StaffMaintenance';
import { Success } from '../pages/Success';
import { ProtectedRoute, StaffRoute } from './ProtectedRoute';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/fein"
          element={
            <ProtectedRoute>
              <Fein />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lost-found"
          element={
            <ProtectedRoute>
              <LostFoundFeed />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lost-found/post"
          element={
            <ProtectedRoute>
              <LostFoundPost />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lost-found/search"
          element={
            <ProtectedRoute>
              <LostFoundSearch />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inbox"
          element={
            <ProtectedRoute>
              <Inbox />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat/:otherUid"
          element={
            <ProtectedRoute>
              <Chat />
            </ProtectedRoute>
          }
        />
        <Route
          path="/maintenance"
          element={
            <ProtectedRoute>
              <MaintenanceReport />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-reports"
          element={
            <ProtectedRoute>
              <MyReports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/maintenance"
          element={
            <StaffRoute>
              <StaffMaintenance />
            </StaffRoute>
          }
        />
        <Route
          path="/success"
          element={
            <ProtectedRoute>
              <Success />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
