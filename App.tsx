import React, {useEffect, useState} from 'react';
import {StatusBar} from 'react-native';
import {GuestUtilityNavigator} from './src/app/guest-utility/GuestUtilityNavigator';
import {BrandLaunchScreen} from './src/features/welcome/screens/BrandLaunchScreen';
import {WelcomeUtilityTour} from './src/features/welcome/screens/WelcomeUtilityTour';
import {localPreferenceKeys, useLocalPreference} from './src/shared/persistence/useLocalPreference';
import {palette} from './src/shared/theme/visualTokens';

type AppPhase = 'loader' | 'onboarding' | 'main';

function App(): React.JSX.Element {
  const [onboardingCompleted, setOnboardingCompleted, hydrated] =
    useLocalPreference<boolean>(localPreferenceKeys.onboardingCompleted, false);
  const [phase, setPhase] = useState<AppPhase>('loader');

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    const timer = setTimeout(() => {
      setPhase(onboardingCompleted ? 'main' : 'onboarding');
    }, 5000);

    return () => clearTimeout(timer);
  }, [hydrated, onboardingCompleted]);

  const finishOnboarding = () => {
    setOnboardingCompleted(true);
    setPhase('main');
  };

  return (
    <>
      <StatusBar
        barStyle="light-content"
        backgroundColor={palette.background}
        translucent={false}
      />
      {phase === 'loader' ? <BrandLaunchScreen /> : null}
      {phase === 'onboarding' ? (
        <WelcomeUtilityTour onFinish={finishOnboarding} />
      ) : null}
      {phase === 'main' ? <GuestUtilityNavigator /> : null}
    </>
  );
}

export default App;
