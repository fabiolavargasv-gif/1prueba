"use client";

import { useState } from "react";
import * as XLSX from "xlsx";
import { Card, SecondaryButton } from "@/components/ui";
import { AREAS_DESARROLLO, UNIDADES } from "@/data/unidades";
import { GRADOS_ORDEN, dataParaPie, dataParaBarras } from "@/lib/metrics";
import {
  Pie,
  PieChart,
  Cell,
  Legend,
  Tooltip,
  ResponsiveContainer,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";

/* ========================= Tarjetas de métricas ========================= */

const CARD_ACCENTS = {
  "No cumplió": "text-rose-600",
  "En proceso": "text-amber-600",
  Finalizado: "text-emerald-600",
};

export function StatsCards({ resumen }) {
  const items = [
    { label: "Total evaluaciones", value: resumen.total, accent: "text-[#003F5C]" },
    {
      label: "No cumplió",
      value: `${resumen.porcentajes["No cumplió"]}%`,
      sub: `${resumen.porGrado["No cumplió"]} unidades`,
      accent: CARD_ACCENTS["No cumplió"],
    },
    {
      label: "En proceso",
      value: `${resumen.porcentajes["En proceso"]}%`,
      sub: `${resumen.porGrado["En proceso"]} unidades`,
      accent: CARD_ACCENTS["En proceso"],
    },
    {
      label: "Finalizado",
      value: `${resumen.porcentajes["Finalizado"]}%`,
      sub: `${resumen.porGrado["Finalizado"]} unidades`,
      accent: CARD_ACCENTS["Finalizado"],
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((item) => (
        <Card key={item.label} className="!p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {item.label}
          </p>
          <p className={`mt-1.5 text-2xl font-bold ${item.accent}`}>{item.value}</p>
          {item.sub && <p className="mt-0.5 text-xs text-slate-400">{item.sub}</p>}
        </Card>
      ))}
    </div>
  );
}

/* ============================== Filtros ================================= */

export function Filters({ filtros, setFiltros }) {
  const hayFiltrosActivos = filtros.unidad || filtros.area || filtros.grado;

  function update(field, value) {
    setFiltros((prev) => ({ ...prev, [field]: value }));
  }

  function limpiar() {
    setFiltros({ unidad: "", area: "", grado: "" });
  }

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="min-w-[200px]">
        <label className="block text-xs font-medium uppercase tracking-wide text-slate-500 mb-1">
          Unidad
        </label>
        <select
          value={filtros.unidad}
          onChange={(e) => update("unidad", e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#005A7A] focus:outline-none focus:ring-2 focus:ring-[#005A7A]/20"
        >
          <option value="">Todas las unidades</option>
          {UNIDADES.map((u) => (
            <option key={u.id} value={u.unidad}>
              {u.unidad}
            </option>
          ))}
        </select>
      </div>

      <div className="min-w-[200px]">
        <label className="block text-xs font-medium uppercase tracking-wide text-slate-500 mb-1">
          Área de desarrollo
        </label>
        <select
          value={filtros.area}
          onChange={(e) => update("area", e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#005A7A] focus:outline-none focus:ring-2 focus:ring-[#005A7A]/20"
        >
          <option value="">Todas las áreas</option>
          {AREAS_DESARROLLO.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      <div className="min-w-[180px]">
        <label className="block text-xs font-medium uppercase tracking-wide text-slate-500 mb-1">
          Grado de cumplimiento
        </label>
        <select
          value={filtros.grado}
          onChange={(e) => update("grado", e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#005A7A] focus:outline-none focus:ring-2 focus:ring-[#005A7A]/20"
        >
          <option value="">Todos los estados</option>
          {GRADOS_ORDEN.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      {hayFiltrosActivos && (
        <SecondaryButton type="button" onClick={limpiar} className="ml-auto">
          Limpiar filtros
        </SecondaryButton>
      )}
    </div>
  );
}

/* ============================ Gráfico de torta ============================ */

const COLORS = {
  "No cumplió": "#E11D48",
  "En proceso": "#F5C400",
  Finalizado: "#159B9B",
};

export function PieChartCumplimiento({ resumen }) {
  const data = dataParaPie(resumen);
  const hayDatos = resumen.total > 0;

  return (
    <Card
      title="Distribución por grado de cumplimiento"
      subtitle="Porcentaje de unidades en cada estado"
    >
      {hayDatos ? (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={2}
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
              >
                {data.map((entry) => (
                  <Cell key={entry.name} fill={COLORS[entry.name]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex h-72 items-center justify-center text-sm text-slate-400">
          No hay evaluaciones registradas para estos filtros.
        </div>
      )}
    </Card>
  );
}

/* =========================== Gráfico de barras ============================ */

export function BarChartEstado({ evaluaciones, groupBy, title, subtitle }) {
  const data = dataParaBarras(evaluaciones, groupBy);
  const hayDatos = data.length > 0;

  return (
    <Card title={title} subtitle={subtitle}>
      {hayDatos ? (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
              <XAxis
                dataKey="nombre"
                tick={{ fontSize: 11, fill: "#6B7280" }}
                interval={0}
                angle={-25}
                textAnchor="end"
                height={70}
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#6B7280" }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="No cumplió" stackId="a" fill={COLORS["No cumplió"]} />
              <Bar dataKey="En proceso" stackId="a" fill={COLORS["En proceso"]} />
              <Bar dataKey="Finalizado" stackId="a" fill={COLORS["Finalizado"]} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex h-80 items-center justify-center text-sm text-slate-400">
          No hay evaluaciones registradas para estos filtros.
        </div>
      )}
    </Card>
  );
}

/* ========================= Exportar a Excel =============================== */

const COLUMNAS = [
  { key: "unidad", header: "Unidad que programa" },
  { key: "area_desarrollo", header: "Área de desarrollo" },
  { key: "resultado_impacto", header: "Resultado de impacto (RI)" },
  { key: "actividad_indicador", header: "Actividad / Indicador" },
  { key: "meta_programada", header: "Meta programada" },
  { key: "grado_cumplimiento", header: "Grado de cumplimiento" },
  { key: "evaluacion_cualitativa", header: "Evaluación cualitativa" },
  { key: "acciones_fortalecimiento", header: "Acciones de fortalecimiento" },
  { key: "aporte_resultado_impacto", header: "Aporte al Resultado de Impacto" },
  { key: "updated_at", header: "Última actualización" },
];

export function ExportExcelButton({ evaluaciones }) {
  const [exporting, setExporting] = useState(false);

  function handleExport() {
    setExporting(true);
    try {
      const filas = evaluaciones.map((ev) => {
        const fila = {};
        COLUMNAS.forEach(({ key, header }) => {
          fila[header] = ev[key] ?? "";
        });
        return fila;
      });

      const hoja = XLSX.utils.json_to_sheet(filas);
      hoja["!cols"] = COLUMNAS.map(() => ({ wch: 32 }));

      const libro = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(libro, hoja, "Evaluaciones POI");

      const fecha = new Date().toISOString().slice(0, 10);
      XLSX.writeFile(libro, `evaluaciones_poi_${fecha}.xlsx`);
    } finally {
      setExporting(false);
    }
  }

  return (
    <SecondaryButton
      type="button"
      onClick={handleExport}
      disabled={exporting || evaluaciones.length === 0}
    >
      {exporting ? "Exportando…" : "Exportar a Excel"}
    </SecondaryButton>
  );
}
