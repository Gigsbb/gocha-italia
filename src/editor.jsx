import {createRoot} from 'react-dom/client';
import Admin from './admin';
import './app.css';
import './admin.css';

const model=JSON.parse(document.getElementById('state').textContent);
if(model.admin)createRoot(document.getElementById('root')).render(<Admin model={model}/>);
