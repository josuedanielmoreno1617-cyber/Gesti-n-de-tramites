import React, { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider, setCachedAccessToken } from "../../lib/firebase";
import { FileText, MessageSquare, LayoutDashboard, Search, CheckCircle, Award, LogOut, Menu, X, Calendar } from "lucide-react";

export function AppLayout() {
  const [user, setUser] = useState<any>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser && location.pathname !== "/") {
        navigate("/");
      }
    });
    return () => unsubscribe();
  }, [location, navigate]);

  const handleSignOut = async () => {
    await signOut(auth);
    setCachedAccessToken(null);
    navigate("/");
  };

  const navLinks = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Trámites y Guías", path: "/tramites", icon: FileText },
    { name: "Reclamos", path: "/reclamos", icon: MessageSquare },
    { name: "Chat Asistente", path: "/chatbot", icon: Search },
    { name: "Logros y Gamificación", path: "/logros", icon: Award },
  ];

  if (!user && location.pathname !== "/") {
    return null; // Don't render layout if not authenticated and not on login page
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar for desktop */}
      {user && (
        <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white border-r border-slate-800">
          <div className="p-6 flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold">P</div>
            <span className="text-lg font-semibold tracking-tight">Panamá Gestión</span>
          </div>
          
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium text-sm">{link.name}</span>
                </Link>
              );
            })}
          </nav>
          
          <div className="p-4 border-t border-slate-800">
            <div className="flex items-center gap-3 mb-4 px-2">
              <div className="w-8 h-8 rounded-full bg-slate-700 overflow-hidden">
                {user.photoURL ? <img src={user.photoURL} alt="User" /> : <div className="w-full h-full flex items-center justify-center text-xs">{user.email?.charAt(0).toUpperCase()}</div>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.displayName || "Usuario"}</p>
                <p className="text-xs text-slate-400 truncate">{user.email}</p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Cerrar Sesión
            </button>
          </div>
        </aside>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {user && (
          <header className="md:hidden flex items-center justify-between p-4 bg-slate-900 text-white">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center font-bold text-xs">P</div>
              <span className="font-semibold">Panamá Gestión</span>
            </div>
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-slate-300">
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </header>
        )}

        {/* Mobile menu */}
        {isMenuOpen && user && (
          <div className="md:hidden bg-slate-800 text-white flex flex-col p-4 space-y-2">
             {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-700"
                >
                  <Icon className="w-5 h-5" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
             <button
              onClick={() => { handleSignOut(); setIsMenuOpen(false); }}
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-slate-700 text-left"
            >
              <LogOut className="w-5 h-5" />
              Cerrar Sesión
            </button>
          </div>
        )}

        <div className="flex-1 overflow-auto p-4 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
