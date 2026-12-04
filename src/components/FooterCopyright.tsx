'use client';

import { useEffect, useState } from 'react';
import { getNavData } from '@/lib/navData';

export default function FooterCopyright() {
  const [siteName, setSiteName] = useState('Marketplace');

  useEffect(() => {
    getNavData().then((d) => {
      if (d?.site?.websiteName) setSiteName(d.site.websiteName);
    });
  }, []);

  return <p>&copy; {new Date().getFullYear()} {siteName}. All rights reserved.</p>;
}
