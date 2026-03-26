import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import UserDashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import ViewComplaints from './pages/ViewComplaints';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ComplaintProvider } from './context/ComplaintContext';
import { NotificationProvider } from './context/NotificationContext';

function PrivateRoute({ children }) {
    const { currentUser } = useAuth();
    return currentUser ? children : <Navigate to="/login" />;
}

function IndexRoute() {
    const { currentUser } = useAuth();
    if (!currentUser) return <Navigate to="/login" />;
    return currentUser.isAdmin ? <AdminDashboard /> : <UserDashboard />;
}

function App() {

  return (
    <AuthProvider>
        <NotificationProvider>
            <ComplaintProvider>
                <Router>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/signup" element={<Signup />} />
                        <Route path="/" element={<IndexRoute />} />
                        <Route path="/complaints" element={
                            <PrivateRoute>
                                <ViewComplaints />
                            </PrivateRoute>
                        } />
                    </Routes>
                </Router>
            </ComplaintProvider>
        </NotificationProvider>
    </AuthProvider>
  )
}

export default App
