import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DemoProvider } from '../../client/src/context/DemoContext';
import { Layout } from '../../client/src/components/Layout';
import { Overview } from '../../client/src/pages/admin/Overview';
import { POSBilling } from '../../client/src/pages/admin/POSBilling';
import { SalesHistory } from '../../client/src/pages/admin/SalesHistory';
import { Medicines } from '../../client/src/pages/admin/Medicines';
import { Inventory } from '../../client/src/pages/admin/Inventory';
import { Purchases } from '../../client/src/pages/admin/Purchases';
import { Suppliers } from '../../client/src/pages/admin/Suppliers';
import { Customers } from '../../client/src/pages/admin/Customers';
import { Reports } from '../../client/src/pages/admin/Reports';
import { WebsiteBuilder } from '../../client/src/pages/admin/WebsiteBuilder';
import { QRCodePage } from '../../client/src/pages/admin/QRCodePage';
import { StaffRoles } from '../../client/src/pages/admin/StaffRoles';

export function App() {
  return (
    <DemoProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/admin" element={<Overview />} />
            <Route path="/admin/pos" element={<POSBilling />} />
            <Route path="/admin/sales" element={<SalesHistory />} />
            <Route path="/admin/medicines" element={<Medicines />} />
            <Route path="/admin/inventory" element={<Inventory />} />
            <Route path="/admin/purchases" element={<Purchases />} />
            <Route path="/admin/suppliers" element={<Suppliers />} />
            <Route path="/admin/customers" element={<Customers />} />
            <Route path="/admin/reports" element={<Reports />} />
            <Route path="/admin/website-builder" element={<WebsiteBuilder />} />
            <Route path="/admin/qr-code" element={<QRCodePage />} />
            <Route path="/admin/roles" element={<StaffRoles />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </DemoProvider>
  );
}

export default App;
