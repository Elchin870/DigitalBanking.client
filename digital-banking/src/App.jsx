import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import SignInPage from './components/Auth/SignInPage';
import SignUpPage from './components/Auth/SignUpPage';
import MainPage from './components/Profile/MainPage';
import Forbidden from './components/RoleControl/Forbidden';
import Unauthorized from './components/RoleControl/Unauthorized';
import ProtectedRoute from './components/RoleControl/ProtectedRoute'
import SendPage from './components/Profile/SendPage';
import DepositPage from './components/Profile/DepositPage';
import DepositSuccess from './components/Profile/DepositSuccess';
import ProfilePage from './components/Profile/ProfilePage';
import ChatPage from './components/Profile/ChatPage';
import MainLayout from './layouts/MainLayout';
import { NotificationProvider } from './context/NotificationContext';
import AdminLogin from './components/Admin/AdminLogin';
import AdminPage from './components/Admin/AdminPage';


function App() {
  return (
    <Router>
      <NotificationProvider>
        <MainLayout>
          <Routes>
            <Route path='/' element={<SignInPage />} />
            <Route path='/signup' element={<SignUpPage />} />
            <Route path='/adminlogin' element={<AdminLogin />} />
            <Route path='/forbidden' element={<Forbidden />} />
            <Route path='/unauthorized' element={<Unauthorized />} />

            <Route path="/mainpage" element={
              <ProtectedRoute requiredRole="user">
                <MainPage />
              </ProtectedRoute>
            } />

            <Route path="/send" element={
              <ProtectedRoute requiredRole="user">
                <SendPage />
              </ProtectedRoute>
            } />

            <Route path="/deposit" element={
              <ProtectedRoute requiredRole="user">
                <DepositPage />
              </ProtectedRoute>
            } />

            <Route path="/deposit-success" element={
              <ProtectedRoute requiredRole="user">
                <DepositSuccess />
              </ProtectedRoute>
            } />

            <Route path="/profile" element={
              <ProtectedRoute requiredRole="user">
                <ProfilePage />
              </ProtectedRoute>
            } />

            <Route path="/chat" element={
              <ProtectedRoute requiredRole="user">
                <ChatPage />
              </ProtectedRoute>
            } />

            <Route path="/adminpage" element={
              <ProtectedRoute requiredRole="admin">
                <AdminPage />
              </ProtectedRoute>
            } />
          </Routes>
        </MainLayout>
      </NotificationProvider>
    </Router>
  );
}

export default App
