import { useState } from 'react';
import { Button } from '@/components/ui';

export function WelcomeCard() {
  const [count, setCount] = useState(0);

  return (
    <section className="card">
      <h1>App Cau Vong Demo</h1>
      <p>
        ReactJS + TypeScript + Vite starter with feature-based architecture and IDE agent harness.
      </p>
      <div>
        <Button onClick={() => setCount((prev) => prev + 1)}>Count: {count}</Button>
      </div>
    </section>
  );
}
