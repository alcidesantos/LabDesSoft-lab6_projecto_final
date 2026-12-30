// frontend/src/pages/ProfilePage.jsx
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const ROLE_LABEL = {
  CITIZEN: "Cidadão",
  OPERATOR: "Operador",
  COORDINATOR: "Coordenador",
  ADMIN: "Administrador",
};

const ACCENT_SWATCHES = [
  { id: "blue",   color: "#2563eb", label: "Azul" },
  { id: "orange", color: "#fa8e00", label: "Laranja" },
  { id: "purple", color: "#9333ea", label: "Roxo" },
  { id: "yellow", color: "#e2c626", label: "Amarelo" },
  { id: "red",    color: "#dc2626", label: "Vermelho" },
  { id: "green",  color: "#16a34a", label: "Verde" },
  { id: "pink",   color: "#df5a96", label: "Rosa" },
];

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { theme, accent, setTheme, setAccent } = useTheme();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  if (!user) return null;

  return (
    <section>
      <div className="page-header">
        <h2>Perfil</h2>
      </div>

      <div className="panel">
        <h3>Dados</h3>
        <dl className="detail-list">
          <dt>Nome</dt>
          <dd>{user.name}</dd>
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>Papel</dt>
          <dd>{ROLE_LABEL[user.role] || user.role}</dd>
          <dt>Região</dt>
          <dd>{user.region || "—"}</dd>
        </dl>
      </div>

      <div className="panel">
        <h3>Aparência</h3>

        <div className="form-field">
          <span>Tema</span>
          <div className="theme-toggle-row">
            <button
              type="button"
              className={`theme-option ${theme === "light" ? "active" : ""}`}
              onClick={() => setTheme("light")}
            >
              ☀️ Claro
            </button>
            <button
              type="button"
              className={`theme-option ${theme === "dark" ? "active" : ""}`}
              onClick={() => setTheme("dark")}
            >
              🌙 Escuro
            </button>
          </div>
        </div>

        <div className="form-field" style={{ marginTop: "1.1rem" }}>
          <span>Cor de destaque</span>
          <div className="accent-picker">
            {ACCENT_SWATCHES.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`accent-swatch ${accent === s.id ? "active" : ""}`}
                style={{ backgroundColor: s.color }}
                onClick={() => setAccent(s.id)}
                title={s.label}
                aria-label={`Cor ${s.label}`}
                aria-pressed={accent === s.id}
              />
            ))}
          </div>
        </div>

        <div className="form-actions" style={{ marginTop: "1.5rem" }}>
          <button type="button" className="btn btn-secondary" onClick={handleLogout}>
            Terminar sessão
          </button>
        </div>
      </div>
    </section>
  );
}