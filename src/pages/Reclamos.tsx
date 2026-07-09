import React, { useState } from "react";
import { auth, db, cachedAccessToken } from "../lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { FileWarning, Send, Clock, CheckCircle } from "lucide-react";

export function Reclamos() {
  const [entity, setEntity] = useState("ACODECO");
  const [type, setType] = useState("Cobros Indebidos");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [ticketId, setTicketId] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !cachedAccessToken) {
      alert("Debe iniciar sesión para enviar un reclamo y autorizar el envío de correo.");
      return;
    }
    
    setIsSubmitting(true);
    setStatus("idle");
    
    try {
      // 1. Guardar en Firestore
      const reclamoData = {
        userId: auth.currentUser.uid,
        userEmail: auth.currentUser.email,
        entity,
        type,
        description,
        status: "Recibido",
        createdAt: serverTimestamp(),
      };
      
      const docRef = await addDoc(collection(db, "reclamos"), reclamoData);
      setTicketId(docRef.id);

      // 2. Enviar comprobante por correo (Gmail API)
      const emailBody = `
        <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0f172a;">Comprobante de Reclamo</h2>
          <p>Hola,</p>
          <p>Hemos recibido su reclamo a través de <strong>Panamá Gestión</strong>. A continuación los detalles:</p>
          <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <p><strong>N° de Seguimiento:</strong> ${docRef.id}</p>
            <p><strong>Entidad:</strong> ${entity}</p>
            <p><strong>Motivo:</strong> ${type}</p>
            <p><strong>Estado:</strong> Recibido</p>
          </div>
          <p>Le notificaremos por este medio cuando su caso avance a "En Revisión" o se emita una respuesta oficial.</p>
          <p style="color: #64748b; font-size: 12px; mt-4;">Este es un correo automático, por favor no responda.</p>
        </div>
      `;

      const response = await fetch("/api/workspace/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${cachedAccessToken}`
        },
        body: JSON.stringify({
          to: auth.currentUser.email,
          subject: `Acuse de Recibo: Reclamo N° ${docRef.id.slice(0, 8)}`,
          body: emailBody
        })
      });

      if (!response.ok) {
        throw new Error("No se pudo completar el envío del correo.");
      }

      // 3. Notificar al equipo interno por Google Chat
      try {
        await fetch("/api/workspace/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${cachedAccessToken}`
          },
          body: JSON.stringify({
            message: `*Nuevo Reclamo Recibido*\nID: ${docRef.id.slice(0, 8)}\nEntidad: ${entity}\nMotivo: ${type}\nUsuario: ${auth.currentUser.email}`
          })
        });
      } catch (chatError) {
        console.error("Error enviando notificación al chat de equipo", chatError);
      }

      setStatus("success");
      setDescription("");
      
    } catch (error) {
      console.error(error);
      setStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reclamos y Quejas</h1>
        <p className="text-slate-500 mt-1">Envíe y dé seguimiento a sus reclamos oficiales con entidades públicas.</p>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm">
        {status === "success" ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Reclamo Enviado</h2>
            <p className="text-slate-600 mb-6">
              Su número de seguimiento es <strong className="text-slate-900">#{ticketId.slice(0,8).toUpperCase()}</strong>
            </p>
            <div className="bg-slate-50 p-4 rounded-xl inline-block text-left mb-6">
              <p className="text-sm text-slate-700 flex items-center gap-2">
                <Send className="w-4 h-4 text-blue-600" />
                Documento generado y enviado correctamente a tu correo: 
                <strong>{auth.currentUser?.email}</strong>
              </p>
            </div>
            <div>
              <button onClick={() => setStatus("idle")} className="text-blue-600 font-medium hover:underline">
                Enviar otro reclamo
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {status === "error" && (
              <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm border border-red-100">
                No se pudo completar el envío del correo. Por favor intente nuevamente.
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Entidad a Reclamar</label>
                <select 
                  value={entity}
                  onChange={(e) => setEntity(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ACODECO">ACODECO</option>
                  <option value="ASEP">ASEP</option>
                  <option value="DGI">DGI</option>
                  <option value="Municipio">Municipio</option>
                  <option value="CSS">Caja de Seguro Social</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Tipo de Reclamo</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Cobros Indebidos">Cobros Indebidos</option>
                  <option value="Demoras en Trámites">Demoras en Trámites</option>
                  <option value="Incumplimiento Normativo">Incumplimiento Normativo</option>
                  <option value="Mala Atención">Mala Atención</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Correo de Notificación (Automático)
              </label>
              <input 
                type="text" 
                value={auth.currentUser?.email || ""} 
                disabled 
                className="w-full bg-slate-100 border border-slate-200 text-slate-500 rounded-xl px-4 py-3 text-sm cursor-not-allowed"
              />
              <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                <FileWarning className="w-3 h-3" />
                Se enviará el acuse de recibo y actualizaciones a este correo.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Descripción del Caso</label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Describa brevemente su situación..."
              ></textarea>
            </div>

            <div className="pt-4 flex justify-end">
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="flex items-center gap-2 bg-blue-600 text-white font-medium px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>Procesando...</>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Enviar Reclamo
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
        <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-slate-400" />
          Estado de sus reclamos recientes
        </h3>
        <div className="text-sm text-slate-500 text-center py-4">
          Sus reclamos enviados aparecerán aquí para seguimiento.
        </div>
      </div>
    </div>
  );
}
