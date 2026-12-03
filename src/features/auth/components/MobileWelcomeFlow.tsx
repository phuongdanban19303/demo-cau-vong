import { useCallback, useState } from 'react';
import { WelcomeStory } from '@/features/auth/components/WelcomeStory';
import { getMotionPreference } from '@/features/auth/services/motionPreference';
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
  initialStep?: 'welcome' | 'carousel' | 'register' | 'login';
  onAuthenticated: (payload: AuthenticatedPayload) => void;
}

export function MobileWelcomeFlow({
  initialStep = 'welcome',
  onAuthenticated,
}: MobileWelcomeFlowProps) {
  const [step, setStep] = useState(() =>
    initialStep === 'welcome' && getMotionPreference()?.matches ? 'carousel' : initialStep
  );
  const openSlides = useCallback(() => setStep('carousel'), []);

  return (
    <main className="mobile-welcome-viewport">
      <div className="mobile-welcome-shell">
        {step === 'welcome' ? <WelcomeStory onContinue={openSlides} /> : null}

        {step === 'carousel' ? (
          <OnboardingCarousel
            onStartRegister={() => setStep('register')}
            onStartLogin={() => setStep('login')}
          />
        ) : null}

        {step === 'register' ? (
          <RegisterFlow
            onBackToWelcome={openSlides}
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
            onBackToWelcome={openSlides}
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
