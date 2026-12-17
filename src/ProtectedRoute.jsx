import { Navigate } from "react-router-dom";
const ProtectedRoute = ({ children, storageKey, loginPath }) => {
  return localStorage.getItem(storageKey) ? children : <Navigate to={loginPath} replace />;
};
export default ProtectedRoute;
