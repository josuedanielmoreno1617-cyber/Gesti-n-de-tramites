import React, { useState } from "react";
import { Search, Filter, ExternalLink, FileText, CheckCircle2 } from "lucide-react";

export function Tramites() {
  const [searchTerm, setSearchTerm] = useState("");

  const tramites = [
    {
      id: 1,
      title: "Aviso de Operación",
      entity: "Ministerio de Comercio e Industrias (MICI)",
      description: "Requisito obligatorio para iniciar actividades comerciales o industriales en Panamá.",
      cost: "Oficial: Según capital invertido (Mín. $15.00)",
      time: "Inmediato (Online)",
      requirements: ["Cédula del Representante", "Pacto Social", "Ubicación del local"],
      url: "https://www.panamaemprende.gob.pa/",
      target: "Mipymes y Empresas"
    },
    {
      id: 2,
      title: "Registro de Marca",
      entity: "DIGERPI",
      description: "Protección legal del nombre o logo de su empresa para uso comercial exclusivo.",
      cost: "Aprox. $140.00 en timbres y publicación",
      time: "6 a 8 meses",
      requirements: ["Poder a abogado", "Declaración Jurada", "Diseño de la marca"],
      url: "https://www.mici.gob.pa/direccion-general-del-registro-de-la-propiedad-industrial-digerpi/",
      target: "Todos"
    },
    {
      id: 3,
      title: "Facturación Electrónica (SFEP)",
      entity: "Dirección General de Ingresos (DGI)",
      description: "Adopción del sistema de facturación electrónica obligatorio para comercios.",
      cost: "Gratis (Facturador Gratuito DGI) o PAC (Costo variable)",
      time: "3 a 5 días hábiles",
      requirements: ["RUC", "Firma Electrónica", "Inscripción en e-Tax 2.0"],
      url: "https://dgi.mef.gob.pa/",
      target: "Empresas"
    }
  ];

  const filteredTramites = tramites.filter(t => t.title.toLowerCase().includes(searchTerm.toLowerCase()) || t.entity.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Trámites y Guías</h1>
        <p className="text-slate-500 mt-1">Busque y consulte los requisitos oficiales para sus gestiones en Panamá.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Buscar por nombre, entidad..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
          />
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors shadow-sm">
          <Filter className="w-5 h-5" />
          Filtros
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTramites.map((tramite) => (
          <div key={tramite.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col overflow-hidden">
            <div className="p-5 flex-1">
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-md mb-3 inline-block">
                {tramite.entity}
              </span>
              <h3 className="font-bold text-slate-900 text-lg leading-tight mb-2">{tramite.title}</h3>
              <p className="text-sm text-slate-600 mb-4 line-clamp-2">{tramite.description}</p>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-slate-500 w-16">Costo:</span>
                  <span className="font-medium text-slate-900">{tramite.cost}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-slate-500 w-16">Plazo:</span>
                  <span className="font-medium text-slate-900">{tramite.time}</span>
                </div>
              </div>

              <div>
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2 block">Requisitos Clave</span>
                <ul className="space-y-1">
                  {tramite.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 mt-auto">
              <a
                href={tramite.url}
                target="_blank"
                rel="noreferrer"
                className="w-full flex items-center justify-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                Ir a Portal Oficial
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
