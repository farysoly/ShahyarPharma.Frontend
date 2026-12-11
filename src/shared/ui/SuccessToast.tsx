import { useEffect, useState } from 'react';

let notify: ((message: string) => void) | null = null;

export function showSuccessToast(message: string): void {
  notify?.(message);
}

export function SuccessToastHost() {
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => {
    notify = setMessage;
    return () => {
      if (notify === setMessage) notify = null;
    };
  }, []);
  useEffect(() => {
    if (message === null) return;
    const timer = window.setTimeout(() => {
      setMessage(null);
    }, 4000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [message]);
  if (message === null) return null;
  return (
    <div
      role="status"
      className="fixed bottom-6 left-1/2 z-[60] max-w-sm -translate-x-1/2 rounded-lg border bg-background px-4 py-2 text-sm shadow-lg"
    >
      {message}
    </div>
  );
}
