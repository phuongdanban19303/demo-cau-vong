import { useState } from 'react';
import type { DemoSession, RegisteredAccountRecord } from '../types/auth.types';
import { LoginView } from './LoginView';
import { OnboardingCarousel } from './OnboardingCarousel';
import { RegisterFlow } from './RegisterFlow';

export interface AuthenticatedPayload {
  session: DemoSession;
  account: RegisteredAccountRecord;
  isNewRegistration: boolean;
  isDemo: boolean;
}

export interface MobileWelcomeFlowProps {
  initialStep?: 'carousel' | 'register' | 'login';
  onAuthenticated: (payload: AuthenticatedPayload) => void;
}

export function MobileWelcomeFlow({
  initialStep = 'carousel',
  onAuthenticated,
}: MobileWelcomeFlowProps) {
  const [step, setStep] = useState<'carousel' | 'register' | 'login'>(initialStep);

  return (
    <main className="mobile-welcome-viewport">
      <div className="mobile-welcome-shell">
        {step === 'carousel' ? (
          <OnboardingCarousel
            onStartRegister={() => setStep('register')}
            onStartLogin={() => setStep('login')}
          />
        ) : null}

        {step === 'register' ? (
          <RegisterFlow
            onBackToWelcome={() => setStep('carousel')}
            onSwitchToLogin={() => setStep('login')}
            onRegistered={({ session, account }) =>
              onAuthenticated({
                session,
                account,
                isNewRegistration: true,
                isDemo: false,
              })
            }
          />
        ) : null}

        {step === 'login' ? (
          <LoginView
            onBackToWelcome={() => setStep('carousel')}
            onSwitchToRegister={() => setStep('register')}
            onSignedIn={({ session, account, isDemo }) =>
              onAuthenticated({
                session,
                account,
                isNewRegistration: false,
                isDemo,
              })
            }
          />
        ) : null}
      </div>
    </main>
  );
}
