import { useEffect, useRef } from 'react';
import dotteamHtml from '../dotteam-a1b.html?raw';

export default function App() {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        iframeRef.current?.contentWindow?.postMessage({ type: 'dotteam:escape' }, '*');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="w-screen h-dvh overflow-hidden bg-white">
      <iframe
        ref={iframeRef}
        srcDoc={dotteamHtml}
        title="DotTeam — A1B Interactive Design Prototype"
        className="block w-full h-full border-0"
      />
    </div>
  );
}
