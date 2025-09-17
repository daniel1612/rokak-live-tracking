import { SSE_URL } from './constants';
import type { CoordinateEvent } from './types';


export function connectSSE(
  onMessage: (p: CoordinateEvent) => void,
  onOpen?: () => void,
  onError?: (e: Event) => void
) {
  const es = new EventSource(SSE_URL);
  let closed = false;

  es.addEventListener('open', () => { if (!closed) onOpen?.(); });
  es.addEventListener('error', (e) => { if (!closed) onError?.(e); });

  es.addEventListener('coordinate', (ev: MessageEvent) => {

    if (closed) return;
    try {
      const data = JSON.parse(ev.data) as CoordinateEvent;
      onMessage(data);
    } catch (err) {
      if (!closed) console.error('Bad SSE payload', err);
    }
  });

  return () => {
    closed = true;
    es.close();
  };
}
