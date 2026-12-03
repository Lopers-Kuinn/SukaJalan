import React from 'react';
import { SiteHeader } from './SiteHeader';
import { SiteFooter, FloatingWhatsApp } from './SiteFooter';

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
      <FloatingWhatsApp />
    </div>
  );
}
