import { useState } from 'react';
import { isInstalled, isIOS, useInstallPrompt } from '../lib/install';

const IOS_STEPS = [
  <>Open <b>vice-dex.web.app</b> in <b>Safari</b>. It won't work from Chrome or from inside apps like Instagram or WhatsApp. Open the link in Safari first.</>,
  <>Tap the <b>Share</b> button (the square with an arrow pointing up). It's at the bottom of the screen, or at the top on iPad.</>,
  <>Scroll down and tap <b>Add to Home Screen</b>. If you don't see it, tap <b>Edit Actions</b> at the bottom and add it.</>,
  <>Keep the name <b>ViceDex</b> and tap <b>Add</b>.</>,
  <>Open ViceDex from your home screen. It opens full screen like a normal app.</>,
];

const ANDROID_STEPS = [
  <>Open <b>vice-dex.web.app</b> in <b>Chrome</b>.</>,
  <>Tap the <b>⋮</b> menu at the top right.</>,
  <>Tap <b>Add to Home screen</b>, then <b>Install</b>. On some phones it says <b>Install app</b>.</>,
  <>Confirm, and ViceDex appears on your home screen and in your app list.</>,
  <>On Samsung Internet, tap the <b>☰</b> menu, then <b>Add page to</b> → <b>Home screen</b>.</>,
];

function Steps({ title, icon, steps, accent }: { title: string; icon: string; steps: React.ReactNode[]; accent: string }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-night-900/60 p-4 sm:p-5">
      <h2 className={`font-display text-3xl tracking-wide ${accent}`}>
        {icon} {title}
      </h2>
      <ol className="mt-3 space-y-3">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-3 text-sm">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-bold">{i + 1}</span>
            <span className="pt-0.5 leading-relaxed text-zinc-200">{s}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function InstallPage() {
  const install = useInstallPrompt();
  const [copied, setCopied] = useState(false);
  const ios = isIOS();
  const iosCard = <Steps key="ios" title="iPhone & iPad" icon="🍎" steps={IOS_STEPS} accent="text-neon-pink" />;
  const androidCard = <Steps key="android" title="Android" icon="🤖" steps={ANDROID_STEPS} accent="text-neon-yellow" />;

  const share = async () => {
    const url = 'https://vice-dex.web.app';
    if (navigator.share) {
      try {
        await navigator.share({ title: 'ViceDex — GTA VI Tips', url });
      } catch {
        /* closed */
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-5xl tracking-wide">📲 Install the app</h1>
        <p className="max-w-2xl text-zinc-400">
          Put ViceDex on your phone's home screen. It opens full screen like a normal app, works offline once you've opened a page, and there's nothing to download from an app store.
        </p>
      </div>

      {isInstalled() ? (
        <p className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-200">✅ You're already using the installed app.</p>
      ) : (
        install && (
          <button onClick={install} className="w-full rounded-2xl bg-neon-pink px-4 py-3 font-semibold text-white sm:w-auto">
            Install ViceDex now
          </button>
        )
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{ios ? [iosCard, androidCard] : [androidCard, iosCard]}</div>

      <section className="space-y-2 rounded-2xl border border-white/10 p-4 text-sm text-zinc-300">
        <h2 className="font-display text-2xl tracking-wide text-white">Good to know</h2>
        <p>Sign in with Google in the app to keep your ticked checklists on every device. On iPhone, progress saved in Safari doesn't carry over to the home-screen app by itself, so signing in brings it across.</p>
        <p>New tips show up by themselves. If something looks old, close the app fully and open it again.</p>
        <button onClick={share} className="mt-1 rounded-lg bg-white/10 px-3 py-1.5 font-medium text-white hover:bg-white/15">
          {copied ? 'Link copied ✓' : 'Share ViceDex with a friend'}
        </button>
      </section>
    </div>
  );
}
