import { MANUAL_POST_URL } from './constants';


export async function postManualDetection(lng: number, lat: number) {

  const res = await fetch(MANUAL_POST_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lng, lat }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Manual detection failed: ${res.status} ${text}`);
  }
}
