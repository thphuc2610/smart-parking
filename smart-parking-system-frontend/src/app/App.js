import React from "react";
import { HashRouter as Router } from "react-router-dom";
import { AuthProvider } from "./providers/AuthContext";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
