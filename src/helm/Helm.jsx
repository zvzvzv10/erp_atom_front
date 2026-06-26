import { useState } from 'react';
import TemplateRenderer from './Renderer.jsx';
import { initialState, computeVals } from './logic.js';
import template from './template.html?raw';
import './helmet.css';

export default function Helm() {
  const [state, setRaw] = useState(initialState);
  // merging setState (accepts a patch object or an updater fn) — matches DCLogic.
  const setState = (u) => setRaw((s) => ({ ...s, ...(typeof u === 'function' ? u(s) : u) }));
  const vals = computeVals(state, setState);
  return <TemplateRenderer template={template} vals={vals} />;
}
