import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Register from './pages/Register'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Upload from './pages/Upload'
import Share from './pages/Share'
import SharedWithMe from './pages/SharedWithMe'
import Logs from './pages/Logs'
import AdminPanel from './pages/AdminPanel'
import AdminUsers from './pages/AdminUsers'
import AdminSharing from './pages/AdminSharing'
import AdminFailedAttempts from './pages/AdminFailedAttempts'
import AdminAccountDeletions from './pages/AdminAccountDeletions'
import NotFound from './pages/NotFound'
import AccessFile from './pages/AccessFile'
import ProtectedRoute from './components/ProtectedRoute'
import Revoke from './pages/Revoke'
import History from './pages/History'
import Downloads from './pages/Downloads'
import Profile from './pages/Profile'
import ProfileSettings from './pages/ProfileSettings'
import ShareMulti from './pages/ShareMulti'
import LandingPage from './pages/LandingPage'
import AIChatbot from './components/AIChatbot'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/access/:fileId" element={<AccessFile />} />
        <Route path="/dashboard" element={
          <ProtectedRoute><Dashboard /></ProtectedRoute>
        } />
        <Route path="/upload" element={
          <ProtectedRoute><Upload /></ProtectedRoute>
        } />
        <Route path="/share/:fileId" element={
          <ProtectedRoute><Share /></ProtectedRoute>
        } />
        <Route path="/shared" element={
          <ProtectedRoute><SharedWithMe /></ProtectedRoute>
        } />
        <Route path="/logs/:fileId" element={
          <ProtectedRoute><Logs /></ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute><AdminPanel /></ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute><AdminUsers /></ProtectedRoute>
        } />
        <Route path="/admin/sharing" element={
          <ProtectedRoute><AdminSharing /></ProtectedRoute>
        } />
        <Route path="/admin/failed" element={
          <ProtectedRoute><AdminFailedAttempts /></ProtectedRoute>
        } />
        <Route path="/admin/deletions" element={
          <ProtectedRoute><AdminAccountDeletions /></ProtectedRoute>
        } />
        <Route path="/revoke/:fileId" element={
          <ProtectedRoute><Revoke /></ProtectedRoute>
        } />
        <Route path="/history" element={
          <ProtectedRoute><History /></ProtectedRoute>
        } />
        <Route path="/downloads" element={
          <ProtectedRoute><Downloads /></ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute><Profile /></ProtectedRoute>
        } />
        <Route path="/profile/settings" element={
          <ProtectedRoute><ProfileSettings /></ProtectedRoute>
        } />
        <Route path="/sharemulti" element={
          <ProtectedRoute><ShareMulti /></ProtectedRoute>
        } />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <AIChatbot />
    </BrowserRouter>
  )
}

export default App