import { Component, useState, type ReactNode } from 'react';
import { Button } from './Controls.tsx';

/** Saves what can be read. Gives the parts that couldn't be, by name, or null when the saving was cancelled. */
export type Rescue = () => Promise<readonly string[] | null>;

/**
 * Reads every part of an app's data on its own, so that one broken part doesn't take the others with it.
 * Fails only when nothing at all can be read.
 */
export async function readWhatWorks<T>(names: readonly string[], read: (name: string) => Promise<T[]>): Promise<{ data: Record<string, T[]>; lost: string[] }> {
  const got = await Promise.allSettled(names.map(name => read(name)));
  const lost = names.filter((_, i) => got[i]!.status === 'rejected');
  if (names.length && lost.length === names.length) throw (got[0] as PromiseRejectedResult).reason;
  return { data: Object.fromEntries(names.map((name, i) => { const g = got[i]!; return [name, g.status === 'fulfilled' ? g.value : []]; })), lost };
}

/** Instead of a white page: what happened, a way back, and a way to my data. */
export function CrashScreen({ detail, onReload, onBackUp }: { detail?: string; onReload: () => void; onBackUp: Rescue }) {
  const [state, setState] = useState<'idle' | 'busy' | 'failed' | { lost: readonly string[] }>('idle');
  const save = async () => { setState('busy'); try { const lost = await onBackUp(); setState(lost ? { lost } : 'idle'); } catch { setState('failed'); } };
  return (
    <main className="ui-crash">
      <h1 className="text-title1">Something went wrong</h1>
      <p className="mt-2 text-secondary">What you saved is still on this phone. Reloading usually helps.</p>
      <div className="mt-8 grid gap-2">
        <Button block variant="primary" onClick={onReload}>Reload</Button>
        <Button block icon="save" loading={state === 'busy'} onClick={() => void save()}>Download a backup</Button>
      </div>
      <p className="mt-3 min-h-[2lh] text-footnote text-secondary" role="status">
        {state === 'failed' ? 'That didn’t work. Reload first, then try again.' : typeof state === 'object' && (state.lost.length ? `Made, without the parts that can’t be read: ${state.lost.join(', ')}.` : 'The backup was made.')}
      </p>
      {detail && <details className="ui-crash-detail"><summary>What happened</summary><p>{detail}</p></details>}
    </main>
  );
}

/** The app was updated while it was open, so a screen's file is gone from the server: the new version has it. */
const isStaleFile = (e: Error) => /dynamically imported module|Importing a module script failed|module script/i.test(e.message);

/** Around a whole app. `app`: its short name, to tell its reloads from those of the others. */
export class CrashBoundary extends Component<{ app: string; onBackUp: Rescue; children: ReactNode }, { error: Error | null }> {
  override state = { error: null as Error | null };
  static getDerivedStateFromError(error: unknown) { return { error: error instanceof Error ? error : new Error(String(error)) }; }
  override componentDidCatch(error: Error) {
    const key = `${this.props.app}-reload`, last = Number(sessionStorage.getItem(key) ?? 0);
    if (!isStaleFile(error) || !navigator.onLine || Date.now() - last < 30_000) return;
    sessionStorage.setItem(key, String(Date.now()));
    location.reload();
  }
  override render() {
    const { error } = this.state;
    return error ? <CrashScreen detail={error.message} onReload={() => location.assign('/')} onBackUp={this.props.onBackUp} /> : this.props.children;
  }
}
