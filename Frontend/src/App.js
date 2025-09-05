import "./App.css";
import { AppProvider } from "@shopify/polaris";
import "@shopify/polaris/build/esm/styles.css";
import enTranslations from "@shopify/polaris/locales/en.json";
import {BrowserRouter as Router,Routes,Route,Navigate,useNavigate} from "react-router-dom";
import { useEffect } from "react";
import Login from "./Login";
import Products from "./pages/Products";
import Layout from "./Layout";

// ProtectedRoute component to restrict access to authenticated users
function ProtectedRoute({ children}) {
  const isAuthenticated = !!localStorage.getItem("authToken");


  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return children;
}

// RedirectAuthenticated component to prevent access to login if authenticated
function RedirectAuthenticated({ children }) {
  const isAuthenticated = !!localStorage.getItem("authToken");
  return isAuthenticated ? <Navigate to="/products" replace /> : children;
}

function App() {
  return (
    <AppProvider i18n={enTranslations}>
      <Router>
        <Routes>
          {/* Login route: Only accessible if not authenticated */}
          <Route
            path="/"
            element={
              <RedirectAuthenticated>
                <div className="main-login-page">
                  <Login />
                </div>
              </RedirectAuthenticated>
            }
          />
          {/* Protected routes under Layout */}
          <Route element={<Layout />}>
            <Route
              path="/products"
              element={
                <ProtectedRoute>
                  <Products />
                </ProtectedRoute>
              }
            />
          </Route>
          {/* Redirect any unknown routes to login */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AppProvider>
  );
}

export default App;
