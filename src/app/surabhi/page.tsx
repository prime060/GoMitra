import React, { Suspense } from 'react';
import { SurabhiAssistant } from '@/components/surabhi/SurabhiAssistant';

export default function SurabhiPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[60vh] text-nature-800 text-xs font-bold">
        <span>Loading Surabhi...</span>
      </div>
    }>
      <SurabhiAssistant />
    </Suspense>
  );
}
