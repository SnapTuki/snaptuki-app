import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css';
import { ApolloProvider } from '@apollo/client/react'
import { client } from './lib/apollo/client.js';


const root = document.getElementById('root');
if (!root) throw new Error('The portal root element is missing.');
createRoot(root).render(
  <StrictMode>
    <ApolloProvider client={client}>
      <App />
    </ApolloProvider>
  </StrictMode>,
)
