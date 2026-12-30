// frontend/src/components/Layout.jsx
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const isDark = theme === "dark";

  return (
    <div className="app">
      <header className="app-header">
        <h1>Gestão de Catástrofes</h1>
        <nav className="app-nav">
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/incidents">Ocorrências</NavLink>
          {(user?.role === "ADMIN" ||
            user?.role === "OPERATOR" ||
            user?.role === "COORDINATOR") && (
            <NavLink to="/resources">Recursos</NavLink>
          )}
          <NavLink to="/alerts">Alertas</NavLink>
          {user?.role === "CITIZEN" && (
            <NavLink to="/subscriptions">Subscrições</NavLink>
          )}
          <NavLink to="/profile">Perfil</NavLink>
        </nav>
        <div className="app-user">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            title={isDark ? "Mudar para modo claro" : "Mudar para modo escuro"}
            aria-label={isDark ? "Mudar para modo claro" : "Mudar para modo escuro"}
          >
            {isDark ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
          <span>{user?.name} ({user?.role})</span>
          <button type="button" onClick={handleLogout} className="btn btn-link">
            Sair
          </button>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}