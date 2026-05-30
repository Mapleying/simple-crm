import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ContactsList from './pages/Contacts/ContactsList.jsx';
import ContactDetail from './pages/Contacts/ContactDetail.jsx';
import CompaniesList from './pages/Companies/CompaniesList.jsx';
import CompanyDetail from './pages/Companies/CompanyDetail.jsx';
import Pipeline from './pages/Deals/Pipeline.jsx';
import DealDetail from './pages/Deals/DealDetail.jsx';
import Activities from './pages/Activities/Activities.jsx';

function RequireAuth({ children }) {
  const { user } = useAuth();
  if (user === undefined) return <div className="flex items-center justify-center h-screen text-gray-400">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function PublicOnly({ children }) {
  const { user } = useAuth();
  if (user === undefined) return null;
  if (user) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
          <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />
          <Route element={<RequireAuth><Layout /></RequireAuth>}>
            <Route index element={<Dashboard />} />
            <Route path="contacts" element={<ContactsList />} />
            <Route path="contacts/:id" element={<ContactDetail />} />
            <Route path="companies" element={<CompaniesList />} />
            <Route path="companies/:id" element={<CompanyDetail />} />
            <Route path="deals" element={<Pipeline />} />
            <Route path="deals/:id" element={<DealDetail />} />
            <Route path="activities" element={<Activities />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
