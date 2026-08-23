import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import SavedPage from './pages/SavedPage';
import PartnersPage from './pages/PartnersPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="explorar" element={<ExplorePage />} />
        <Route path="guardados" element={<SavedPage />} />
        <Route path="parceiros" element={<PartnersPage />} />
      </Route>
    </Routes>
  );
}
