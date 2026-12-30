import {createRoot,hydrateRoot} from 'react-dom/client';
import {makeView} from './view';
import Admin from './admin';
import './app.css';

const model=JSON.parse(document.getElementById('state').textContent);
const container=document.getElementById('root');
if(model.admin)createRoot(container).render(<Admin model={model}/>);
else {
 const Site=makeView(model,window.location);
 hydrateRoot(container,<Site/>);
}
