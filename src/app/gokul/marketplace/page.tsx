import dynamic from 'next/dynamic';

const GokulApp = dynamic(() => import('@/game/ui/GokulApp'), {
  ssr: false,
  loading: () => (
    <div className="min-h-[100dvh] bg-[#FDF8EE] flex flex-col items-center justify-center gap-2 text-[#382820]">
      <h1 className="font-serif text-3xl">MARKETPLACE</h1>
      <p className="text-xs text-[#79513A]">Loading living Indian Gram Haat…</p>
    </div>
  ),
});

export default function GokulMarketplacePage() {
  return <GokulApp mapId="marketplace" />;
}
