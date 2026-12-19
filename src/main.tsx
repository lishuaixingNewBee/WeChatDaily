import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router-dom';
import Page from './routes/page';
import './routes/index.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><HashRouter><Routes><Route path="/*" element={<Page />} /></Routes></HashRouter></React.StrictMode>);
