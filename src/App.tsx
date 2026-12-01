import { AuthProvider } from '@/features/auth';
import { DemoShell } from '@/features/demo-shell';

export function App() {
  return (
    <AuthProvider>
      <DemoShell />
    </AuthProvider>
  );
}

export default App;
