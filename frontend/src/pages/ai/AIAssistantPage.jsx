import { useState, useRef, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import DOMPurify from 'dompurify';
import { aiApi } from '@/api/ai.api';
import Topbar from '@/components/layout/Topbar';
import Button from '@/components/ui/Button';
import styles from './AIAssistantPage.module.css';

const SUGGESTIONS = [
  'Maxay tahay dakhliga bishaan? (Revenue this month?)',
  'Show me top 5 best-selling products',
  'Badeecadaha heerka hooseeya soo tus (Low stock items)',
  'Revenue comparison last 3 months',
];

export default function AIAssistantPage() {
  const [input, setInput]     = useState('');
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Salaan! Waxaan ku caawin karaa su\'aalaha ganacsiga. Somali iyo English labadaba garanayaa. (Hello! I can help with your business questions in Somali and English.)' },
  ]);
  const bottomRef = useRef(null);

  const ask = useMutation({
    mutationFn: (query) => aiApi.query({ query }),
    onSuccess: ({ data }) => {
      setMessages((m) => [...m, { role: 'ai', text: data.response ?? data.answer }]);
    },
    onError: () => {
      setMessages((m) => [...m, { role: 'ai', text: 'Error occurred. Please try again.' }]);
    },
  });

  const send = (text) => {
    const q = text ?? input.trim();
    if (!q) return;
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setInput('');
    ask.mutate(q);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, ask.isPending]);

  return (
    <>
      <Topbar title="AI Assistant" />
      <div className={styles.page}>
        <div className={styles.chat}>
          {messages.map((m, i) => (
            <div key={i} className={[styles.bubble, m.role === 'user' ? styles.user : styles.ai].join(' ')}>
              {m.role === 'ai' && <div className={styles.aiMark}>🤖</div>}
              <div
                className={styles.text}
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(m.text) }}
              />
            </div>
          ))}
          {ask.isPending && (
            <div className={[styles.bubble, styles.ai].join(' ')}>
              <div className={styles.aiMark}>🤖</div>
              <div className={styles.typing}><span /><span /><span /></div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className={styles.suggestions}>
          {SUGGESTIONS.map((s) => (
            <button key={s} className={styles.chip} onClick={() => send(s)}>{s}</button>
          ))}
        </div>

        <form className={styles.inputBar} onSubmit={(e) => { e.preventDefault(); send(); }}>
          <input
            className={styles.input}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about your business…"
            disabled={ask.isPending}
          />
          <Button type="submit" loading={ask.isPending} disabled={!input.trim()}>Send</Button>
        </form>
      </div>
    </>
  );
}
