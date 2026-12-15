import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DemoProvider } from './context/DemoContext';
import { Layout } from './components/Layout';
import { DemoSelector } from './pages/DemoSelector';
import { PublicHome } from './pages/public/PublicHome';
import { PublicAbout } from './pages/public/PublicAbout';
import { PublicServices } from './pages/public/PublicServices';
import { PublicProducts } from './pages/public/PublicProducts';
import { PublicContact } from './pages/public/PublicContact';
import { PublicInfo } from './pages/public/PublicInfo';
import { Overview } from './pages/admin/Overview';
import { POSBilling } from './pages/admin/POSBilling';
import { SalesHistory } from './pages/admin/SalesHistory';
import { Medicines } from './pages/admin/Medicines';
import { Inventory } from './pages/admin/Inventory';
import { Purchases } from './pages/admin/Purchases';
import { Suppliers } from './pages/admin/Suppliers';
import { Customers } from './pages/admin/Customers';
import { Reports } from './pages/admin/Reports';
import { WebsiteBuilder } from './pages/admin/WebsiteBuilder';
import { QRCodePage } from './pages/admin/QRCodePage';
import { StaffRoles } from './pages/admin/StaffRoles';

export function App() {
  return (
    <DemoProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DemoSelector />} />
          <Route path="/store/:slug" element={<PublicHome />} />
          <Route path="/store/:slug/about" element={<PublicAbout />} />
          <Route path="/store/:slug/services" element={<PublicServices />} />
          <Route path="/store/:slug/products" element={<PublicProducts />} />
          <Route path="/store/:slug/contact" element={<PublicContact />} />
          <Route path="/store/:slug/info" element={<PublicInfo />} />

          <Route
            path="/admin"
            element={
              <Layout>
                <Overview />
              </Layout>
            }
          />
          <Route
            path="/admin/pos"
            element={
              <Layout>
                <POSBilling />
              </Layout>
            }
          />
          <Route
            path="/admin/sales"
            element={
              <Layout>
                <SalesHistory />
              </Layout>
            }
          />
          <Route
            path="/admin/medicines"
            element={
              <Layout>
                <Medicines />
              </Layout>
            }
          />
          <Route
            path="/admin/inventory"
            element={
              <Layout>
                <Inventory />
              </Layout>
            }
          />
          <Route
            path="/admin/purchases"
            element={
              <Layout>
                <Purchases />
              </Layout>
            }
          />
          <Route
            path="/admin/suppliers"
            element={
              <Layout>
                <Suppliers />
              </Layout>
            }
          />
          <Route
            path="/admin/customers"
            element={
              <Layout>
                <Customers />
              </Layout>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <Layout>
                <Reports />
              </Layout>
            }
          />
          <Route
            path="/admin/website-builder"
            element={
              <Layout>
                <WebsiteBuilder />
              </Layout>
            }
          />
          <Route
            path="/admin/qr-code"
            element={
              <Layout>
                <QRCodePage />
              </Layout>
            }
          />
          <Route
            path="/admin/roles"
            element={
              <Layout>
                <StaffRoles />
              </Layout>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </DemoProvider>
  );
}

export default App;
