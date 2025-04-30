'use client';

import { InfiniteCanvas } from '@/components/Canvas';

export default function Page() {
  return (
    <main className="w-screen h-screen overflow-hidden">
      <InfiniteCanvas />
    </main>
  );
}