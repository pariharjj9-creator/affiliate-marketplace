'use client';

export interface TrackEventData {
  type:
    | 'page_view'
    | 'product_view'
    | 'affiliate_click'
    | 'pin_view'
    | 'pin_save'
    | 'pin_share'
    | 'hotspot_click'
    | 'search';
  path?: string;
  productId?: string;
  pinId?: string;
  platform?: string;
  query?: string;
}

export function trackEvent(data: TrackEventData) {
  if (typeof window === 'undefined') return;
  try {
    fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, path: data.path ?? window.location.pathname }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* ignore */
  }
}
