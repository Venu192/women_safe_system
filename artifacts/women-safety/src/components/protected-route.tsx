import { Route, Switch, Redirect } from "wouter";
import { useAuth } from "@/lib/auth";

export function ProtectedRoute({ 
  path, 
  component: Component, 
  adminOnly = false 
}: { 
  path: string; 
  component: React.ComponentType<any>; 
  adminOnly?: boolean;
}) {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <Route path={path}>
      {(params) => {
        if (!isAuthenticated) return <Redirect to="/login" />;
        if (adminOnly && !isAdmin) return <Redirect to="/dashboard" />;
        return <Component {...params} />;
      }}
    </Route>
  );
}
