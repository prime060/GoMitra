import dynamic from 'next/dynamic';

const GokulApp = dynamic(() => import('@/game/ui/GokulApp'), {
  ssr: false,
  loading: () => (
    <div className="min-h-[100dvh] bg-[#FDF8EE] flex flex-col items-center justify-center gap-2 text-[#382820]">
      <h1 className="font-serif text-3xl">GOKULAM</h1>
      <p className="text-xs text-[#79513A]">Loading expansive HD-2D sanctuary…</p>
    </div>
  ),
});

export default function GokulPage() {
  return <GokulApp mapId="gokulam" />;
}
