import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import { mountApp } from './app/App.ts';

const root = document.getElementById('app');
if (!root) throw new Error('Missing #app root element');
mountApp(root);
