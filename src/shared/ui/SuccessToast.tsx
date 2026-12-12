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
      className="fixed start-0 end-0 bottom-6 z-[60] mx-auto max-w-sm rounded-lg border bg-background px-4 py-2 text-sm shadow-lg"
    >
      {message}
    </div>
  );
}
