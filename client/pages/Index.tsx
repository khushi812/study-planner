import { Navigate } from "react-router-dom";

// This page is no longer used - routing is handled in App.tsx
export default function Index() {
  return <Navigate to="/" replace />;
}
