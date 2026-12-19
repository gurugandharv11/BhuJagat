import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { BuyPage } from './pages/BuyPage';
import { SellPage } from './pages/SellPage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';
import { LandRecordsPage } from './pages/LandRecordsPage';
import { MapPage } from './pages/MapPage';
import { FutureVisionPage } from './pages/FutureVisionPage';
import { ComparePage } from './pages/ComparePage';
import { RequirementsPage } from './pages/RequirementsPage';
import { AuctionsPage } from './pages/AuctionsPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPage } from './pages/AdminPage';
import { LocationSeoPage } from './pages/LocationSeoPage';
import { FaqPage, PolicyPage, SupportPage } from './pages/InfoPages';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/buy" element={<BuyPage />} />
            <Route path="/sell" element={<SellPage />} />
            <Route path="/property/:id" element={<PropertyDetailPage />} />
            <Route path="/land-records" element={<LandRecordsPage />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/future-vision" element={<FutureVisionPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/requirements" element={<RequirementsPage />} />
            <Route path="/auctions" element={<AuctionsPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/lands/:stateSlug" element={<LocationSeoPage />} />
            <Route path="/lands/:stateSlug/:districtSlug" element={<LocationSeoPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/privacy" element={<PolicyPage kind="privacy" />} />
            <Route path="/terms" element={<PolicyPage kind="terms" />} />
            <Route path="/disclaimer" element={<PolicyPage kind="disclaimer" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
}
