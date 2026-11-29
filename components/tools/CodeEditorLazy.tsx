'use client';

import dynamic from 'next/dynamic';

/** Loads the (heavy) code editor after the page has painted; the placeholder keeps the same size. */
const CodeEditor = dynamic(() => import('./CodeEditor'), {
  ssr: false,
  loading: () => (
    <div className="ide dark ide-loading" aria-busy="true" aria-label="Loading the code editor">
      <div className="ide-bar">
        <div className="ide-left"><span className="ide-skel w1" /><span className="ide-skel w2" /></div>
        <div className="ide-right"><span className="ide-skel w3" /></div>
      </div>
      <div className="ide-body">
        <div className="ide-code"><span className="ide-skel-msg">Loading the editor…</span></div>
        <div className="ide-side" />
      </div>
      <div className="ide-foot"><span>● Loading…</span></div>
    </div>
  ),
});

export default CodeEditor;
