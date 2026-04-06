import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { BrowserRouter, Route, Routes } from 'react-router';
import Layout from './layout/layout.jsx';
import Main from './pages/countries/main/main.jsx';
import Form from './pages/countries/form/form.jsx';
import Cities from './pages/cites/main/main.jsx';
import FormCities from './pages/cites/form/form.jsx';
import { AppProviders } from './context/indexContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
    <AppProviders>
        <Routes>
          <Route path="/login" element={<App />} />
          
          <Route path="/" element={<Layout />}>
            <Route path='/countries' element={<Main />} />
            <Route path='/countries/new' element={<Form status={'add'}/>} />
            <Route path='/countries/edit' element={<Form status={'edit'}/>} />
            <Route path='/cities' element={<Cities />} />
            <Route path='/cities/new' element={<FormCities status={'add'}/>} />
            <Route path='/cities/edit' element={<FormCities status={'edit'}/>} />
          </Route>
          
          <Route path="*" element={<div>الصفحة غير موجودة</div>} />
        </Routes>
    </AppProviders>
      
      
    </BrowserRouter>
  </StrictMode>
);