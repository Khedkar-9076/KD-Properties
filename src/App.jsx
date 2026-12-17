
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "./context/LangContext";
import { ThemeProvider } from "./context/ThemeContext";

import Header from "./componet/Header";
import Footer from "./componet/Footer";
import Home from "./pages/Home";
import Properties from "./pages/Properties";
import PropertyDetails from "./pages/PropertyDetails";
import About from "./pages/About";
import Contact from "./pages/Contact";
import CustomerLogin from "./pages/CustomerLogin";
import CustomerRegister from "./pages/CustomerRegister";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./admin/AdminDashboard";
import AddProperty from "./admin/AddProperty";
import ManageProperties from "./admin/ManageProperties";
import EditProperty from "./admin/EditProperty";
import AdminEnquiries from "./admin/AdminEnquiries";
import AdminCustomers from "./admin/AdminCustomers";
import CustomerDashboard from "./pages/CustomerDashboard";
import Enquiry from "./pages/Enquiry";
import ProtectedRoute from "./ProtectedRoute";
import AdminSettings from "./admin/AdminSettings";

function App() {
  return (
    <ThemeProvider>
    <LanguageProvider>
      <BrowserRouter>

        <Header />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/properties" element={<Properties />} />
          <Route path="/property/:id" element={<PropertyDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/customer-login" element={<CustomerLogin />} />
          <Route path="/customer-register" element={<CustomerRegister />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/admin-dashboard" element={<ProtectedRoute storageKey="adminToken" loginPath="/admin-login"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin-add-property" element={<ProtectedRoute storageKey="adminToken" loginPath="/admin-login"><AddProperty /></ProtectedRoute>} />
          <Route path="/admin-properties" element={<ProtectedRoute storageKey="adminToken" loginPath="/admin-login"><ManageProperties /></ProtectedRoute>} />
          <Route path="/admin-edit-property/:id" element={<ProtectedRoute storageKey="adminToken" loginPath="/admin-login"><EditProperty /></ProtectedRoute>} />
          <Route path="/admin-enquiries" element={<ProtectedRoute storageKey="adminToken" loginPath="/admin-login"><AdminEnquiries /></ProtectedRoute>} />
            <Route path="/customer-dashboard" element={<ProtectedRoute storageKey="customerToken" loginPath="/customer-login"><CustomerDashboard /></ProtectedRoute>} />
            <Route path="/admin-customers" element={<ProtectedRoute storageKey="adminToken" loginPath="/admin-login"><AdminCustomers /></ProtectedRoute>} />
            <Route path="/enquiry" element={<Enquiry />} />
            <Route path="/admin-settings" element={<ProtectedRoute storageKey="adminToken" loginPath="/admin-login"><AdminSettings /></ProtectedRoute>}/>
        </Routes>

        <Footer />
      
      </BrowserRouter>
    </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
