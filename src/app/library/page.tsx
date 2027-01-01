import React, { Suspense } from 'react';
import { BookLibrary } from '@/components/library/BookLibrary';

export default function LibraryPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-[#FAF7EF]" />}>
      <BookLibrary />
    </Suspense>
  );
}
