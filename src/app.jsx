import {hydrateRoot} from 'react-dom/client';
import {makeView} from './view';
import './app.css';

const model=JSON.parse(document.getElementById('state').textContent);
const Site=makeView(model,window.location);
hydrateRoot(document.getElementById('root'),<Site/>);
