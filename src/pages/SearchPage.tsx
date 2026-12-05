import { useSearchParams } from 'react-router-dom';
import { searchTips } from '../lib/search';
import { TipCard } from '../components/TipCard';

export function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get('q') ?? '';
  const results = searchTips(q);
  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl tracking-wide">
        {q ? <>Results for “{q}”</> : 'All tips'} <span className="text-zinc-500">({results.length})</span>
      </h1>
      {results.length ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((t) => (
            <TipCard key={t.id} tip={t} />
          ))}
        </div>
      ) : (
        <p className="text-zinc-400">Nothing found. Try a shorter word, like “watch”, “pistol” or “chapter 2”.</p>
      )}
    </div>
  );
}
