import AsyncStorage from '@react-native-async-storage/async-storage';
import type {Dispatch, SetStateAction} from 'react';
import {useCallback, useEffect, useState} from 'react';

export const localPreferenceKeys = {
  onboardingCompleted: 'lonestar_connect:onboarding_completed',
  quietMode: 'lonestar_connect:quiet_mode',
  requestQueue: 'lonestar_connect:requestQueue',
  ridePlan: 'lonestar_connect:ride_plan',
  roomScene: 'lonestar_connect:room_scene',
  expandedPlaces: 'lonestar_connect:expanded_places',
  dayPlan: 'lonestar_connect:day_plan',
  assistanceRequests: 'lonestar_connect:assistance_requests',
  activityHistory: 'lonestar_connect:activity_history',
};

export function useLocalPreference<T>(
  key: string,
  defaultValue: T,
): [T, Dispatch<SetStateAction<T>>, boolean] {
  const [value, setValue] = useState<T>(defaultValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;

    AsyncStorage.getItem(key)
      .then(stored => {
        if (!mounted) {
          return;
        }

        if (stored !== null) {
          setValue(JSON.parse(stored));
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (mounted) {
          setHydrated(true);
        }
      });

    return () => {
      mounted = false;
    };
  }, [key]);

  const setStoredValue = useCallback<Dispatch<SetStateAction<T>>>(
    nextValue => {
      setValue(currentValue => {
        const resolvedValue =
          typeof nextValue === 'function'
            ? (nextValue as (current: T) => T)(currentValue)
            : nextValue;

        AsyncStorage.setItem(key, JSON.stringify(resolvedValue)).catch(
          () => undefined,
        );

        return resolvedValue;
      });
    },
    [key],
  );

  return [value, setStoredValue, hydrated];
}
