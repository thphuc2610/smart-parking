import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './app/App';
import './shared/styles/theme.css';
import './shared/styles/index.css';

document.documentElement.style.margin = '0';
document.body.style.margin = '0';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
