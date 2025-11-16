import React, { useEffect, useState } from "react";
import {
  Database,
  FileText,
  Coins,
  Clock,
  Link as LinkIcon,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { API_BASE } from "../../config/api";

type ProjectStatus = "approve" | "reject" | "borderline" | string;

type SponsoredProject = {
  _entity_key: string;
  project_id: string;
  name: string;
  description?: string;
  ai_score: number;
  budget: number;
  duration_months?: number;
  chain: string;
  repo: string;
  contract_address: string;
  status: ProjectStatus;
};

const getStatusColor = (status: ProjectStatus) => {
  switch (status) {
    case "approve":
      return "text-green-400";
    case "reject":
      return "text-red-400";
    case "borderline":
      return "text-yellow-400";
    default:
      return "text-gray-400";
  }
};

const getStatusIcon = (status: ProjectStatus) => {
  switch (status) {
    case "approve":
      return <CheckCircle className="w-5 h-5" />;
    case "reject":
      return <XCircle className="w-5 h-5" />;
    case "borderline":
      return <Clock className="w-5 h-5" />;
    default:
      return <Clock className="w-5 h-5" />;
  }
};

export const ProjectsListView: React.FC = () => {
  const [projects, setProjects] = useState<SponsoredProject[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/sponsored`);
        const data = (await res.json()) as SponsoredProject[];
        setProjects(data);
      } catch (error) {
        // Podrías levantar una notificación global si quisieras
        console.error("Error al cargar proyectos desde Arkiv", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-bold text-white">Proyectos en Arkiv</h2>
        <p className="text-gray-400">
          Proyectos aprobados por Polkadot con seguimiento descentralizado
        </p>
      </div>

      {loading ? (
        <div className="text-center py-20">
          <div className="inline-block w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
          <p className="mt-4 text-gray-400">Cargando desde Arkiv...</p>
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-12 text-center">
          <Database className="w-16 h-16 mx-auto text-gray-600 mb-4" />
          <p className="text-gray-400 mb-2">
            No hay proyectos almacenados en Arkiv todavía
          </p>
          <p className="text-sm text-gray-500">
            Los proyectos aprobados aparecerán aquí
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div
              key={project._entity_key}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:border-purple-500/50 transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-2 flex-1">
                  <div
                    className={`p-2 rounded-lg ${getStatusColor(
                      project.status
                    )} bg-current bg-opacity-10`}
                  >
                    {getStatusIcon(project.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-white truncate">
                      {project.name}
                    </h3>
                    <p className="text-xs text-gray-400 font-mono truncate">
                      {project.project_id}
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-400 mb-4 line-clamp-2 min-h-[40px]">
                {project.description || "Sin descripción"}
              </p>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">AI Score</span>
                  <span className="font-semibold text-purple-400">
                    {(project.ai_score * 100).toFixed(0)}%
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Presupuesto</span>
                  <div className="flex items-center space-x-1">
                    <Coins className="w-4 h-4 text-yellow-400" />
                    <span className="font-semibold text-white">
                      ${project.budget.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Duración</span>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4 text-blue-400" />
                    <span className="font-semibold text-white">
                      {project.duration_months ?? "N/A"} meses
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Chain</span>
                  <span className="text-xs px-2 py-1 bg-purple-500/20 text-purple-300 rounded border border-purple-500/30">
                    {project.chain}
                  </span>
                </div>

                <div className="pt-3 border-t border-white/10 space-y-2">
                  <a
                    href={project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-purple-400 hover:text-purple-300 flex items-center space-x-1 group-hover:underline"
                  >
                    <FileText className="w-3 h-3" />
                    <span>Ver repositorio</span>
                  </a>

                  <div className="flex items-start space-x-1">
                    <LinkIcon className="w-3 h-3 text-gray-500 mt-0.5 flex-shrink-0" />
                    <span className="text-xs text-gray-500 font-mono break-all">
                      {project.contract_address}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10">
                  <div className="flex items-center space-x-1 text-xs text-gray-500 mb-2">
                    <Database className="w-3 h-3" />
                    <span>Arkiv Entity (estado de bloque):</span>
                  </div>
                  <span className="text-xs font-mono text-gray-400 break-all block">
                    {project._entity_key?.substring(0, 24)}...
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
