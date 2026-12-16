'use client';
// Anonymous visit counts through GoatCounter (no cookies). Off until GOATCOUNTER is set in lib/site.js.
// Moving between pages here doesn't reload the site, so each page change is counted by hand.
// count.js skips localhost by itself.
import { useEffect, useState } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { GOATCOUNTER, PAGES, SITE_NAME } from '@/lib/site';

const BP = process.env.NEXT_PUBLIC_BASE_PATH || '';

export default function VisitCounter() {
  const path = usePathname() || '/';
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const p = path.endsWith('/') ? path : path + '/';
    const page = Object.values(PAGES).find(x => x.path === p);
    // The base path keeps the GitHub Pages copy apart from the main site.
    window.goatcounter?.count?.({ path: BP + p, title: page ? page.title : SITE_NAME });
  }, [ready, path]);
  if (!GOATCOUNTER) return null;
  return (
    <Script
      id="goatcounter"
      src="https://gc.zgo.at/count.js"
      data-goatcounter={`https://${GOATCOUNTER}.goatcounter.com/count`}
      data-goatcounter-settings='{"no_onload":true}'
      onReady={() => setReady(true)}
    />
  );
}
