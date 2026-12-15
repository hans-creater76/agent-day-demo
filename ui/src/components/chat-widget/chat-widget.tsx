'use client';

import { ChatBubbleIcon, Cross2Icon } from '@radix-ui/react-icons';
import { useEffect, useRef, useState } from 'react';

import { Button } from '../button';
import { Input } from '../input';
import { GenerativeView } from '../generative-view';

type Spec = Parameters<typeof GenerativeView>[0]['spec'];
type Turn = { question: string; spec?: Spec; error?: string };

export const ChatWidget = ({ endpoint = '/api/chat' }: { endpoint?: string }) => {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' });
  }, [turns, busy, open]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = text.trim();
    if (!question || busy) return;
    const history = turns.slice(-6).map((t) => t.question);
    setText('');
    setBusy(true);
    setTurns((t) => [...t, { question }]);
    let result: Partial<Turn>;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, history }),
      });
      const body = await res.json();
      result = res.ok ? { spec: body.spec } : { error: body.error ?? '답을 만들지 못했습니다' };
    } catch {
      result = { error: '답을 만들지 못했습니다' };
    }
    setTurns((t) => t.map((x, i) => (i === t.length - 1 ? { ...x, ...result } : x)));
    setBusy(false);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
      {open && (
        <section
          aria-label="데이터 챗봇"
          className="flex h-[min(560px,calc(100vh-6rem))] w-[min(420px,calc(100vw-2rem))] flex-col rounded-lg border bg-background shadow-lg"
        >
          <header className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="text-sm font-semibold">데이터 챗봇</h2>
            <button type="button" aria-label="닫기" onClick={() => setOpen(false)}>
              <Cross2Icon />
            </button>
          </header>
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
            {turns.length === 0 && (
              <p className="text-sm text-muted-foreground">
                생산 데이터와 시정조치를 물어보세요. 예: “위험 배치는 몇 건이야?”, “불량률 높은 배치 10개 보여줘”
              </p>
            )}
            {turns.map((t, i) => (
              <div key={i} className="flex flex-col gap-2">
                <p className="self-end rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">{t.question}</p>
                {t.spec && <GenerativeView spec={t.spec} />}
                {t.error && <p className="text-sm text-destructive">{t.error}</p>}
                {!t.spec && !t.error && <p className="text-sm text-muted-foreground">답을 만드는 중…</p>}
              </div>
            ))}
            <div ref={end} />
          </div>
          <form onSubmit={send} className="flex gap-2 border-t p-3">
            <Input
              aria-label="질문"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="질문을 입력하세요"
            />
            <Button type="submit" disabled={busy}>
              보내기
            </Button>
          </form>
        </section>
      )}
      <Button
        type="button"
        size="icon"
        aria-label="챗봇 열기"
        className="size-12 rounded-full shadow-lg"
        onClick={() => setOpen((o) => !o)}
      >
        <ChatBubbleIcon className="size-5" />
      </Button>
    </div>
  );
};
