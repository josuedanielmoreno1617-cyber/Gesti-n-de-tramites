/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Routes, Route } from "react-router";
import { AppLayout } from "./components/layout/AppLayout";
import { LoginPage } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Tramites } from "./pages/Tramites";
import { Reclamos } from "./pages/Reclamos";
import { Chatbot } from "./pages/Chatbot";
import { Gamification } from "./pages/Gamification";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/tramites" element={<Tramites />} />
        <Route path="/reclamos" element={<Reclamos />} />
        <Route path="/chatbot" element={<Chatbot />} />
        <Route path="/logros" element={<Gamification />} />
      </Route>
    </Routes>
  );
}
