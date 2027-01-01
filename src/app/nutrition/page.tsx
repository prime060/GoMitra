import React, { Suspense } from 'react';
import { GauVigyanaWorkspace } from '@/components/gau-vigyana/GauVigyanaWorkspace';

export default function NutritionPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-[#FAF7EF]" />}>
      <GauVigyanaWorkspace />
    </Suspense>
  );
}
