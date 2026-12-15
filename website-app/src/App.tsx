import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PublicHome } from '../../client/src/pages/public/PublicHome';
import { PublicAbout } from '../../client/src/pages/public/PublicAbout';
import { PublicServices } from '../../client/src/pages/public/PublicServices';
import { PublicProducts } from '../../client/src/pages/public/PublicProducts';
import { PublicContact } from '../../client/src/pages/public/PublicContact';
import { PublicInfo } from '../../client/src/pages/public/PublicInfo';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicHome defaultSlug="standard-pharmacy" basePath="" />} />
        <Route path="/about" element={<PublicAbout defaultSlug="standard-pharmacy" basePath="" />} />
        <Route path="/services" element={<PublicServices defaultSlug="standard-pharmacy" basePath="" />} />
        <Route path="/products" element={<PublicProducts defaultSlug="standard-pharmacy" basePath="" />} />
        <Route path="/contact" element={<PublicContact defaultSlug="standard-pharmacy" basePath="" />} />
        <Route path="/info" element={<PublicInfo defaultSlug="standard-pharmacy" basePath="" />} />

        {/* Also allow previewing any custom store slug */}
        <Route path="/store/:slug" element={<PublicHome />} />
        <Route path="/store/:slug/about" element={<PublicAbout />} />
        <Route path="/store/:slug/services" element={<PublicServices />} />
        <Route path="/store/:slug/products" element={<PublicProducts />} />
        <Route path="/store/:slug/contact" element={<PublicContact />} />
        <Route path="/store/:slug/info" element={<PublicInfo />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
