// frontend/src/pages/IncidentsPage.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listIncidents, createIncident } from "../services/incidents";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import IncidentStatusBadge from "../components/IncidentStatusBadge";
import IncidentSeverityBadge from "../components/IncidentSeverityBadge";
import IncidentForm from "../components/IncidentForm";

const ESTADOS = [
  { value: "", label: "Todos os estados" },
  { value: "REPORTED", label: "Reportada" },
  { value: "TRIAGED", label: "Triada" },
  { value: "IN_PROGRESS", label: "Em curso" },
  { value: "RESOLVED", label: "Resolvida" },
  { value: "CLOSED", label: "Fechada" },
  { value: "REJECTED", label: "Rejeitada" },
];

const TIPOS = [
  { value: "", label: "Todos os tipos" },
  { value: "FLOOD", label: "Inundação" },
  { value: "FIRE", label: "Incêndio" },
  { value: "EARTHQUAKE", label: "Sismo" },
  { value: "STORM", label: "Tempestade" },
  { value: "OTHER", label: "Outro" },
];

const FILTROS_INICIAIS = { status: "", type: "", region: "" };
const ATRASO_REGIAO_MS = 300;

export default function IncidentsPage() {
  const [consulta, setConsulta] = useState({ filtros: FILTROS_INICIAIS, atraso: 0 });
  const [resultado, setResultado] = useState(null);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const { filtros } = consulta;
  const temFiltros = Boolean(filtros.status || filtros.type || filtros.region);
  const resultadoAtual = resultado?.consulta === consulta ? resultado : null;
  const incidents = resultadoAtual?.incidents;

  useEffect(() => {
    let ativa = true;

    async function carregar() {
      try {
        const res = await listIncidents(consulta.filtros);
        if (ativa) setResultado({ consulta, incidents: res.incidents });
      } catch (error) {
        if (ativa) setResultado({ consulta, error });
      }
    }

    const timer = consulta.atraso ? setTimeout(carregar, consulta.atraso) : null;
    if (timer === null) carregar();

    return () => {
      ativa = false;
      if (timer !== null) clearTimeout(timer);
    };
  }, [consulta]);

  function atualizarFiltro(field) {
    return (e) => {
      const value = e.target.value;
      setConsulta((atual) => ({
        filtros: { ...atual.filtros, [field]: value },
        atraso: field === "region" ? ATRASO_REGIAO_MS : 0,
      }));
    };
  }

  function recarregar() {
    setConsulta((atual) => ({ filtros: atual.filtros, atraso: 0 }));
  }

  async function criar(payload) {
    setSubmitting(true);
    setFormError(null);
    try {
      await createIncident(payload);
      setMostrarForm(false);
      recarregar();
    } catch (e) {
      setFormError(e);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <div className="page-header">
        <h2>Ocorrências</h2>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setMostrarForm((v) => !v)}
        >
          {mostrarForm ? "Cancelar" : "Nova ocorrência"}
        </button>
      </div>

      {mostrarForm && (
        <div className="panel">
          <h3>Nova ocorrência</h3>
          <IncidentForm
            onSubmit={criar}
            onCancel={() => setMostrarForm(false)}
            submitting={submitting}
          />
          {formError && <ErrorMessage error={formError} />}
        </div>
      )}

      <div className="filters">
        <label className="form-field">
          <span>Estado</span>
          <select value={filtros.status} onChange={atualizarFiltro("status")}>
            {ESTADOS.map((e) => (
              <option key={e.value} value={e.value}>
                {e.label}
              </option>
            ))}
          </select>
        </label>
        <label className="form-field">
          <span>Tipo</span>
          <select value={filtros.type} onChange={atualizarFiltro("type")}>
            {TIPOS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label className="form-field">
          <span>Região</span>
          <input
            type="text"
            value={filtros.region}
            onChange={atualizarFiltro("region")}
            placeholder="ex.: Santarém"
          />
        </label>
        <button
          type="button"
          className="btn btn-secondary filters-clear"
          onClick={() => setConsulta({ filtros: FILTROS_INICIAIS, atraso: 0 })}
          disabled={!temFiltros}
        >
          Limpar filtros
        </button>
      </div>

      {!resultadoAtual && <Loading text="A carregar ocorrências..." />}
      {resultadoAtual?.error && (
        <ErrorMessage error={resultadoAtual.error} onRetry={recarregar} />
      )}

      {incidents && (
        <p role="status">
          {incidents.length === 1
            ? "1 ocorrência encontrada"
            : `${incidents.length} ocorrências encontradas`}
        </p>
      )}

      {incidents?.length === 0 && (
        <EmptyState
          title={temFiltros ? "Sem resultados para os filtros" : "Sem ocorrências"}
          description={
            temFiltros
              ? "Não há ocorrências que correspondam aos filtros."
              : "Não há ocorrências para apresentar."
          }
        />
      )}

      {incidents?.length > 0 && (
        <div className="incidents-list">
          {incidents.map((inc) => (
            <Link
              key={inc.id}
              to={`/incidents/${inc.id}`}
              className="incident-card"
            >
              <div className="incident-card-header">
                <strong>{inc.title}</strong>
                <IncidentStatusBadge status={inc.status} />
              </div>
              <p className="incident-card-desc">{inc.description}</p>
              <div className="incident-card-meta">
                <IncidentSeverityBadge severity={inc.severity} />
                <span>{inc.region}</span>
                <span>{inc.type}</span>
                {inc.assignedTo && <span>Atribuída a {inc.assignedTo.name}</span>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}