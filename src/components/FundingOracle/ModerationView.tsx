import React, { useEffect, useState } from "react";
import { FileText, Coins, CheckCircle, Link as LinkIcon } from "lucide-react";
import { API_BASE } from "../../config/api";

type ModerationViewProps = {
  onNotification: (message: string, type?: "success" | "error") => void;
  onPendingCountChange: (count: number) => void;
};

type PendingMilestone = {
  name: string;
  description: string;
  amount: number;
};

type PendingProject = {
  project_id: string;
  name: string;
  repo: string;
  description: string;
  budget: number;
  duration_months: number;
  milestones: PendingMilestone[];
  submitted_date: string;
  status: "pending";
};

export const ModerationView: React.FC<ModerationViewProps> = ({
  onNotification,
  onPendingCountChange,
}) => {
  const [pendingProjects, setPendingProjects] = useState<PendingProject[]>([]);
  const [selectedProject, setSelectedProject] = useState<PendingProject | null>(
    null
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // en tu backend real podrías llamar a un endpoint /pending
    const fetchPendingProjects = async () => {
      setLoading(true);
      try {
        const mockPending: PendingProject[] = [
          {
            project_id: "pending-001",
            name: "DeFi Lending Platform",
            repo: "https://github.com/example/defi-lending",
            description:
              "Una plataforma de préstamos descentralizada para el ecosistema Polkadot que permite a los usuarios prestar y pedir prestado activos con tasas competitivas.",
            budget: 15000,
            duration_months: 8,
            milestones: [
              {
                name: "Smart Contract Development",
                description: "Desarrollo de contratos inteligentes",
                amount: 5000,
              },
              {
                name: "Frontend & Integration",
                description: "Interfaz de usuario y conexión",
                amount: 6000,
              },
              {
                name: "Testing & Audit",
                description: "Auditoría de seguridad",
                amount: 4000,
              },
            ],
            submitted_date: "2025-01-10",
            status: "pending",
          },
          {
            project_id: "pending-002",
            name: "NFT Marketplace",
            repo: "https://github.com/example/nft-marketplace",
            description:
              "Marketplace de NFTs optimizado para parachains de Polkadot con bajas comisiones y alta velocidad.",
            budget: 8000,
            duration_months: 5,
            milestones: [
              {
                name: "Core Development",
                description: "Desarrollo del núcleo",
                amount: 4000,
              },
              {
                name: "UI/UX Design",
                description: "Diseño de interfaz",
                amount: 2000,
              },
              {
                name: "Launch & Marketing",
                description: "Lanzamiento",
                amount: 2000,
              },
            ],
            submitted_date: "2025-01-12",
            status: "pending",
          },
          {
            project_id: "pending-003",
            name: "Cross-chain Bridge",
            repo: "https://github.com/example/bridge",
            description:
              "Puente seguro para transferencias entre Polkadot y otras blockchains.",
            budget: 25000,
            duration_months: 12,
            milestones: [
              {
                name: "Research & Design",
                description: "Investigación",
                amount: 5000,
              },
              {
                name: "Protocol Development",
                description: "Desarrollo del protocolo",
                amount: 12000,
              },
              {
                name: "Security Audit",
                description: "Auditoría completa",
                amount: 8000,
              },
            ],
            submitted_date: "2025-01-08",
            status: "pending",
          },
        ];

        setPendingProjects(mockPending);
        onPendingCountChange(mockPending.length);
      } catch (error) {
        onNotification("Error al cargar proyectos pendientes", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchPendingProjects();
  }, [onNotification, onPendingCountChange]);

  useEffect(() => {
    onPendingCountChange(pendingProjects.length);
  }, [pendingProjects, onPendingCountChange]);

  const handleEvaluateProject = async (
    project: PendingProject,
    decision: "approve" | "reject"
  ) => {
    setLoading(true);
    try {
      if (decision === "approve") {
        // Evaluación IA
        const evalRes = await fetch(`${API_BASE}/evaluate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            project_id: project.project_id,
            name: project.name,
            repo: project.repo,
            description: project.description,
            budget: project.budget,
            duration_months: project.duration_months,
            milestones: project.milestones,
          }),
        });

        const evalResult = await evalRes.json();

        // Smart contract simulado
        const contractAddress =
          "5" + Math.random().toString(36).substring(2, 15).toUpperCase();

        // Guardar en Arkiv vía backend
        const sponsorRes = await fetch(`${API_BASE}/sponsor`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            project: {
              project_id: project.project_id,
              name: project.name,
              repo: project.repo,
              description: project.description,
              budget: project.budget,
              duration_months: project.duration_months,
              milestones: project.milestones,
            },
            ai_score: evalResult.ai_score,
            decision: "approve",
            contract_address: contractAddress,
          }),
        });

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const result = await sponsorRes.json();

        onNotification(
          `✅ Proyecto aprobado y almacenado en Arkiv (Contract: ${contractAddress.substring(
            0,
            8
          )}...)`,
          "success"
        );

        setPendingProjects((prev) =>
          prev.filter((p) => p.project_id !== project.project_id)
        );
        setSelectedProject(null);
      } else {
        onNotification("❌ Proyecto rechazado", "success");
        setPendingProjects((prev) =>
          prev.filter((p) => p.project_id !== project.project_id)
        );
        setSelectedProject(null);
      }
    } catch (error) {
      onNotification("Error al procesar la evaluación", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-bold text-white">Moderación de Proyectos</h2>
        <p className="text-gray-400">
          Evalúa y aprueba proyectos propuestos a la comunidad Polkadot
        </p>
      </div>

      {loading && pendingProjects.length === 0 ? (
        <div className="text-center py-20">
          <div className="inline-block w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
          <p className="mt-4 text-gray-400">Cargando proyectos pendientes...</p>
        </div>
      ) : pendingProjects.length === 0 ? (
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-12 text-center">
          <CheckCircle className="w-16 h-16 mx-auto text-gray-600 mb-4" />
          <p className="text-gray-400 mb-2">
            No hay proyectos pendientes de evaluación
          </p>
          <p className="text-sm text-gray-500">
            Los nuevos proyectos aparecerán aquí
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Lista de pendientes */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4">
              <h3 className="text-sm font-semibold text-white mb-3">
                Proyectos Pendientes ({pendingProjects.length})
              </h3>
              <div className="space-y-2">
                {pendingProjects.map((project) => (
                  <button
                    key={project.project_id}
                    onClick={() => setSelectedProject(project)}
                    className={`w-full p-4 rounded-lg text-left transition-all ${
                      selectedProject?.project_id === project.project_id
                        ? "bg-purple-500/20 border-2 border-purple-500"
                        : "bg-white/5 border border-white/10 hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-white text-sm">
                        {project.name}
                      </h4>
                      <div className="flex items-center space-x-1">
                        <Coins className="w-3 h-3 text-yellow-400" />
                        <span className="text-xs text-yellow-400">
                          ${project.budget.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 font-mono mb-2">
                      {project.project_id}
                    </p>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">{project.submitted_date}</span>
                      <span className="text-gray-500">
                        {project.duration_months} meses
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Detalle del proyecto seleccionado */}
          <div className="lg:col-span-2">
            {!selectedProject ? (
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-12 h-full flex items-center justify-center">
                <div className="text-center space-y-4">
                  <FileText className="w-16 h-16 mx-auto text-gray-600" />
                  <p className="text-gray-400">
                    Selecciona un proyecto para ver sus detalles
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 space-y-6">
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-2xl font-bold text-white mb-2">
                        {selectedProject.name}
                      </h3>
                      <p className="text-sm text-gray-400 font-mono">
                        {selectedProject.project_id}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-white flex items-center space-x-2">
                        <Coins className="w-6 h-6 text-yellow-400" />
                        <span>${selectedProject.budget.toLocaleString()}</span>
                      </div>
                      <p className="text-sm text-gray-400 mt-1">
                        {selectedProject.duration_months} meses
                      </p>
                    </div>
                  </div>

                  <a
                    href={selectedProject.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 text-sm text-purple-400 hover:text-purple-300"
                  >
                    <LinkIcon className="w-4 h-4" />
                    <span>{selectedProject.repo}</span>
                  </a>
                </div>

                <div className="border-t border-white/10 pt-6">
                  <h4 className="text-sm font-semibold text-white mb-3">
                    Descripción del Proyecto
                  </h4>
                  <p className="text-gray-300 leading-relaxed">
                    {selectedProject.description}
                  </p>
                </div>

                <div className="border-t border-white/10 pt-6">
                  <h4 className="text-sm font-semibold text-white mb-4">
                    Milestones ({selectedProject.milestones.length})
                  </h4>
                  <div className="space-y-3">
                    {selectedProject.milestones.map((milestone, idx) => (
                      <div
                        key={idx}
                        className="p-4 bg-white/5 rounded-lg border border-white/10"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <div className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center text-xs text-purple-400 font-semibold">
                              {idx + 1}
                            </div>
                            <span className="font-semibold text-white">
                              {milestone.name}
                            </span>
                          </div>
                          <span className="text-sm font-semibold text-green-400">
                            ${milestone.amount.toLocaleString()}
                          </span>
                        </div>
                        {milestone.description && (
                          <p className="text-sm text-gray-400 ml-8">
                            {milestone.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-white/10 pt-6">
                  <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg mb-6">
                    <p className="text-sm text-blue-300">
                      <span className="font-semibold">📋 Al aprobar:</span> Se
                      generará un smart contract en Polkadot, el agente IA
                      realizará una re-evaluación y todo se almacenará en Arkiv
                      para seguimiento.
                    </p>
                  </div>

                  <div className="flex space-x-4">
                    <button
                      onClick={() =>
                        handleEvaluateProject(selectedProject, "reject")
                      }
                      disabled={loading}
                      className="flex-1 py-4 bg-red-600/20 hover:bg-red-600/30 border-2 border-red-500 text-red-300 font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? "..." : "❌ Rechazar Proyecto"}
                    </button>
                    <button
                      onClick={() =>
                        handleEvaluateProject(selectedProject, "approve")
                      }
                      disabled={loading}
                      className="flex-1 py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold rounded-lg shadow-lg shadow-green-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <span className="flex items-center justify-center">
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                          Procesando...
                        </span>
                      ) : (
                        "✅ Aprobar y Desplegar"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
