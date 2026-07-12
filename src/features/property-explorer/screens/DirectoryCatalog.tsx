import React from 'react';
import {View} from 'react-native';
import {PlaceInfoCard} from '../../../shared/design-system/utilityCards';
import {Screen, ScreenHeader} from '../../../shared/design-system/uiKit';
import {propertyPlaces} from '../../../domain/guest-services/property/propertyDirectory';
import {localPreferenceKeys, useLocalPreference} from '../../../shared/persistence/useLocalPreference';
import type {ExpandedPlaceState} from '../../../domain/guest-services/models';

export function DirectoryCatalog() {
  const [expandedPlaces, setExpandedVenues] = useLocalPreference<ExpandedPlaceState>(
    localPreferenceKeys.expandedPlaces,
    {},
  );

  const toggleExpanded = (placeId: string) => {
    setExpandedVenues(current => ({...current, [placeId]: !current[placeId]}));
  };

  return (
    <Screen>
      <ScreenHeader
        title="Lonestar Directory"
        subtitle="Browse every place across Lonestar Guest Connect Casino."
      />
      <View>
        {propertyPlaces.map(place => (
          <PlaceInfoCard
            key={place.id}
            place={place}
            expanded={!!expandedPlaces[place.id]}
            onToggleExpanded={() => toggleExpanded(place.id)}
          />
        ))}
      </View>
    </Screen>
  );
}
