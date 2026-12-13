import { jsx as _jsx } from "react/jsx-runtime";
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CaseProvider } from './context/CaseContext';
import { AppRoutes } from './AppRoutes';
export function App() {
    return (_jsx(BrowserRouter, { children: _jsx(AuthProvider, { children: _jsx(CaseProvider, { children: _jsx(AppRoutes, {}) }) }) }));
}
export default App;
