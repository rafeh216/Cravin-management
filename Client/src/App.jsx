import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import SalesEntry from './pages/SalesEntry';
import OwnerDashboard from './pages/OwnerDashboard';
import ReportsPage from './pages/ReportsPage';
import ExpenseList from './pages/ExpenseList';

function App() {
  const { user } = useAuth();

  return (
    <Router>
      <Navbar />
      <Routes>
        {/* Public Route */}
        <Route
          path="/login"
          element={!user ? <LoginPage /> : <Navigate to={user.role === 'Owner' ? "/dashboard" : "/expenses"} />}
        />

        <Route path="/expenses" element={user ? <ExpenseList /> : <Navigate to="/login" />} />
        <Route path="/sales" element={user ? <SalesEntry /> : <Navigate to="/login" />} />
        <Route path="/dashboard" element={user?.role === 'Owner' ? <OwnerDashboard /> : <Navigate to="/expenses" />} />
        <Route path="/reports" element={user?.role === 'Owner' ? <ReportsPage /> : <Navigate to="/expenses" />} />


        {/* Default Redirect */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;