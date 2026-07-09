import React, { useState, useEffect } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { auth, db, cachedAccessToken } from "../lib/firebase";
import { Calendar, Award, AlertCircle, FileText, CheckCircle2, ChevronRight, TrendingUp, CalendarPlus } from "lucide-react";
import { format, addDays } from "date-fns";
import { es } from "date-fns/locale";

export function Dashboard() {
  const [points, setPoints] = useState(0);
  const [recentBadges, setRecentBadges] = useState<string[]>([]);
  
  useEffect(() => {
    // In a real app we'd fetch this from Firestore, but for gamification prototype we simulate it or fetch it.
    const fetchGamification = async () => {
      if (!auth.currentUser) return;
      const q = query(collection(db, "users"), where("userId", "==", auth.currentUser.uid));
      try {
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          const userData = querySnapshot.docs[0].data();
          setPoints(userData.points || 0);
          setRecentBadges(userData.badges || []);
        } else {
          // Defaults for demo if no doc exists yet
          setPoints(150);
          setRecentBadges(["Primer Inicio de Sesión"]);
        }
      } catch(e) {
        setPoints(150);
        setRecentBadges(["Primer Inicio de Sesión"]);
      }
    };
    fetchGamification();
  }, []);

  const upcomingDates = [
    { title: "Declaración de Renta DGI", date: addDays(new Date(), 12), type: "fiscal" },
    { title: "Renovación Patente Municipal", date: addDays(new Date(), 25), type: "municipal" },
  ];

  const handleAddToCalendar = async (item: any) => {
    if (!cachedAccessToken) {
      alert("Debe iniciar sesión con Google para agregar eventos a su calendario.");
      return;
    }

    try {
      const startDateTime = new Date(item.date);
      startDateTime.setHours(9, 0, 0, 0); // 9:00 AM
      const endDateTime = new Date(item.date);
      endDateTime.setHours(10, 0, 0, 0); // 10:00 AM

      const response = await fetch("/api/workspace/calendar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${cachedAccessToken}`
        },
        body: JSON.stringify({
          summary: `Vencimiento: ${item.title}`,
          description: `Recordatorio automático de Panamá Gestión. Asegúrese de cumplir con este trámite a tiempo.`,
          startDateTime: startDateTime.toISOString(),
          endDateTime: endDateTime.toISOString(),
        })
      });

      const data = await response.json();
      if (data.success && data.eventUrl) {
        window.open(data.eventUrl, "_blank");
      } else {
        throw new Error(data.error || "No se pudo crear el evento");
      }
    } catch (error) {
      console.error(error);
      alert("Error al agregar al calendario. Intente nuevamente.");
    }
  };

  const opportunities = [
    { title: "Programa de Apoyo a Mipymes 2026", entity: "AMPYME", status: "Abierto" },
    { title: "Licitación: Suministros de Oficina", entity: "Panamá Compra", status: "Nuevo" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Panel Principal</h1>
          <p className="text-slate-500 text-sm mt-1">Resumen de sus actividades y obligaciones en Panamá.</p>
        </div>
        <div className="flex items-center gap-4 bg-white p-3 px-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 text-amber-500 font-bold">
            <TrendingUp className="w-5 h-5" />
            <span className="text-xl">{points}</span>
            <span className="text-xs text-slate-500 font-normal ml-1 mt-1 uppercase tracking-wider">Puntos</span>
          </div>
          <div className="w-px h-8 bg-slate-200"></div>
          <div className="flex -space-x-2">
            {recentBadges.length > 0 ? (
              <div className="w-8 h-8 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center text-blue-600 shadow-sm" title={recentBadges[0]}>
                <Award className="w-4 h-4" />
              </div>
            ) : (
              <div className="text-xs text-slate-400">Sin insignias aún</div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Vencimientos */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              Próximos Vencimientos
            </h2>
            <button className="text-sm text-blue-600 font-medium hover:underline">Ver calendario completo</button>
          </div>
          <div className="divide-y divide-slate-100">
            {upcomingDates.map((item, idx) => (
              <div key={idx} className="p-5 flex items-start sm:items-center gap-4 flex-col sm:flex-row hover:bg-slate-50 transition-colors">
                <div className="flex-1">
                  <h3 className="font-medium text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-500 capitalize">{format(item.date, "EEEE, d 'de' MMMM", { locale: es })}</p>
                </div>
                <div className={`px-3 py-1 text-xs font-medium rounded-full ${
                  item.type === 'fiscal' ? 'bg-amber-100 text-amber-800' : 'bg-purple-100 text-purple-800'
                }`}>
                  {item.type === 'fiscal' ? 'Obligación Fiscal' : 'Trámite Municipal'}
                </div>
                <div className="flex items-center gap-2 mt-2 sm:mt-0">
                  <button 
                    onClick={() => handleAddToCalendar(item)}
                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Agregar a Google Calendar"
                  >
                    <CalendarPlus className="w-5 h-5" />
                  </button>
                  <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Oportunidades */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-sm overflow-hidden text-white">
          <div className="p-5 border-b border-slate-800">
            <h2 className="font-semibold flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-emerald-400" />
              Oportunidades Mipymes
            </h2>
          </div>
          <div className="p-5 space-y-4">
            {opportunities.map((opp, idx) => (
              <div key={idx} className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-400">{opp.entity}</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded">
                    {opp.status}
                  </span>
                </div>
                <h3 className="font-medium text-sm leading-snug">{opp.title}</h3>
              </div>
            ))}
            <button className="w-full py-2.5 mt-2 text-sm text-center font-medium bg-white text-slate-900 rounded-xl hover:bg-slate-100 transition-colors">
              Ver todas
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
