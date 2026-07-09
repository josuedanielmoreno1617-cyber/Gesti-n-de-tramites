import React, { useState, useEffect } from "react";
import { auth, db } from "../lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { Award, Star, TrendingUp, ShieldCheck, FileCheck, CheckCircle2 } from "lucide-react";

export function Gamification() {
  const [points, setPoints] = useState(150);
  const [badges, setBadges] = useState<string[]>(["Primer Inicio de Sesión"]);

  const allBadges = [
    { id: "login", title: "Primer Inicio de Sesión", icon: ShieldCheck, color: "text-blue-500", bg: "bg-blue-100" },
    { id: "tax", title: "Primera Declaración de Renta", icon: FileCheck, color: "text-emerald-500", bg: "bg-emerald-100" },
    { id: "patent", title: "Patente Comercial Obtenida", icon: Award, color: "text-amber-500", bg: "bg-amber-100" },
    { id: "complaint", title: "Reclamo Solucionado", icon: CheckCircle2, color: "text-purple-500", bg: "bg-purple-100" },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Logros y Gamificación</h1>
        <p className="text-slate-500 mt-1">Acumule puntos completando trámites a tiempo y desbloquee insignias de cumplimiento.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 bg-slate-900 text-white rounded-2xl p-8 border border-slate-800 shadow-sm flex flex-col items-center justify-center text-center">
          <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-4">
            <Star className="w-10 h-10 text-amber-400" />
          </div>
          <h2 className="text-4xl font-bold mb-2">{points}</h2>
          <p className="text-slate-400 font-medium uppercase tracking-widest text-sm">Puntos de Cumplimiento</p>
          
          <div className="mt-8 pt-6 border-t border-slate-800 w-full text-left space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Nivel actual:</span>
              <span className="font-semibold text-blue-400">Emprendedor</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2">
              <div className="bg-blue-500 h-2 rounded-full" style={{ width: "30%" }}></div>
            </div>
            <div className="text-xs text-slate-500 text-right">350 pts para Nivel Mipyme</div>
          </div>
        </div>

        <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <h2 className="font-bold text-lg text-slate-900 mb-6 flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-600" />
            Insignias y Logros
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {allBadges.map((badge) => {
              const Icon = badge.icon;
              const isUnlocked = badges.includes(badge.title);
              
              return (
                <div key={badge.id} className={`p-4 rounded-xl border ${isUnlocked ? 'border-slate-200 bg-white' : 'border-slate-100 bg-slate-50 opacity-60'} flex items-start gap-4 transition-all`}>
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${isUnlocked ? badge.bg : 'bg-slate-200'}`}>
                    <Icon className={`w-6 h-6 ${isUnlocked ? badge.color : 'text-slate-400'}`} />
                  </div>
                  <div>
                    <h3 className={`font-semibold ${isUnlocked ? 'text-slate-900' : 'text-slate-500'}`}>{badge.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{isUnlocked ? '¡Desbloqueado!' : 'Aún no desbloqueado'}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="font-bold text-lg text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-500" />
            ¿Cómo ganar puntos?
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          <div className="p-6 flex justify-between items-center hover:bg-slate-50">
            <div>
              <h3 className="font-medium text-slate-900">Renovar permisos municipales a tiempo</h3>
              <p className="text-sm text-slate-500">Antes de la fecha de vencimiento</p>
            </div>
            <span className="font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full text-sm">+50 pts</span>
          </div>
          <div className="p-6 flex justify-between items-center hover:bg-slate-50">
            <div>
              <h3 className="font-medium text-slate-900">Completar la Facturación Electrónica</h3>
              <p className="text-sm text-slate-500">Registrarse en el SFEP de la DGI</p>
            </div>
            <span className="font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full text-sm">+100 pts</span>
          </div>
          <div className="p-6 flex justify-between items-center hover:bg-slate-50">
            <div>
              <h3 className="font-medium text-slate-900">Reportar quejas con sustento válido</h3>
              <p className="text-sm text-slate-500">Uso responsable del módulo de reclamos</p>
            </div>
            <span className="font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full text-sm">+25 pts</span>
          </div>
        </div>
      </div>
    </div>
  );
}
