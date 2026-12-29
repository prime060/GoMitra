import dynamic from 'next/dynamic';

const ArtLabApp = dynamic(() => import('@/game/ui/ArtLabApp'), {
  ssr: false,
  loading: () => (
    <div className="min-h-[100dvh] bg-[#FDF8EE] flex flex-col items-center justify-center gap-2 text-[#382820]">
      <h1 className="font-serif text-3xl">GOKUL ART LAB V2</h1>
      <p className="text-xs text-[#79513A]">Preparing HD-2D visual benchmark…</p>
    </div>
  ),
});

export default function ArtLabPage() {
  return <ArtLabApp />;
}
