import React, {useMemo, useState} from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, {Marker} from 'react-native-maps';
import {PlaceInfoCard} from '../../../shared/design-system/utilityCards';
import {Chip, EmptyStateView, GlassCard, Screen, ScreenHeader} from '../../../shared/design-system/uiKit';
import {propertyPlaces} from '../../../domain/guest-services/property/propertyDirectory';
import {casinoZones} from '../../../domain/guest-services/casino/casinoDirectory';
import {localPreferenceKeys, useLocalPreference} from '../../../shared/persistence/useLocalPreference';
import {palette} from '../../../shared/theme/visualTokens';
import type {ExpandedPlaceState} from '../../../domain/guest-services/models';

export function PropertyExplorer() {
  const [viewMode, setViewMode] = useState<'map' | 'directory' | 'casino'>('map');
  const [casinoFilter, setCasinoFilter] = useState<'All' | 'Tables' | 'Poker' | 'Slots' | 'Events'>('All');
  const [selectedPlaceId, setSelectedVenueId] = useState<string | null>(
    propertyPlaces[0]?.id ?? null,
  );
  const [expandedPlaces, setExpandedVenues] = useLocalPreference<ExpandedPlaceState>(
    localPreferenceKeys.expandedPlaces,
    {},
  );

  const selectedPlace = useMemo(
    () => propertyPlaces.find(place => place.id === selectedPlaceId) ?? null,
    [selectedPlaceId],
  );

  const visibleCasinoZones = useMemo(
    () => casinoFilter === 'All' ? casinoZones : casinoZones.filter(zone => zone.category === casinoFilter),
    [casinoFilter],
  );

  const propertyCoordinates = useMemo(
    () => propertyPlaces.map((place, index) => ({
      place,
      coordinate: {
        latitude: 36.1147 + ((index % 4) - 1.5) * 0.00042,
        longitude: -115.1728 + (Math.floor(index / 4) - 1) * 0.00048,
      },
    })),
    [],
  );

  const toggleExpanded = (placeId: string) => {
    setExpandedVenues(current => ({...current, [placeId]: !current[placeId]}));
  };

  return (
    <Screen>
      <ScreenHeader
        title="Property Explorer"
        subtitle="Use the visual map or searchable-style directory."
      />
      <View style={styles.viewSwitch}>
        {(['map', 'directory', 'casino'] as const).map(mode => (
          <TouchableOpacity key={mode} onPress={() => setViewMode(mode)} style={[styles.viewOption, viewMode === mode && styles.viewOptionActive]}>
            <Text style={[styles.viewOptionText, viewMode === mode && styles.viewOptionTextActive]}>{mode === 'map' ? 'Live map' : mode === 'directory' ? 'All places' : 'Casino'}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {viewMode === 'map' ? (
      <>
      <GlassCard style={styles.mapCard}>
        <MapView
          style={styles.mapImage}
          initialRegion={{latitude: 36.1147, longitude: -115.1728, latitudeDelta: 0.0045, longitudeDelta: 0.0045}}
          showsCompass
          showsScale
          toolbarEnabled={false}>
          {propertyCoordinates.map(({place, coordinate}, index) => {
            const selected = place.id === selectedPlaceId;
            return (
              <Marker
                key={place.id}
                onPress={() => setSelectedVenueId(place.id)}
                coordinate={coordinate}
                title={place.name}
                description={place.openingHours}
                pinColor={selected ? palette.emerald : palette.deepGreen}
                identifier={`${index + 1}`}
              />
            );
          })}
          {casinoZones.map(zone => <Marker key={zone.id} coordinate={zone.marker} title={zone.name} description={`${zone.category} · ${zone.occupancy}`} pinColor={palette.gold} />)}
        </MapView>
      </GlassCard>
      <View style={styles.previewWrap}>
        {selectedPlace ? (
          <PlaceInfoCard
            compact
            place={selectedPlace}
            expanded={!!expandedPlaces[selectedPlace.id]}
            onToggleExpanded={() => toggleExpanded(selectedPlace.id)}
            onClose={() => setSelectedVenueId(null)}
          />
        ) : (
          <EmptyStateView
            title="No place selected"
            message="Tap any glowing pin on the resort plan to open details."
          />
        )}
      </View>
      </>
      ) : viewMode === 'directory' ? (
        <View style={styles.directoryList}>
          {propertyPlaces.map(place => (
            <PlaceInfoCard
              key={place.id}
              place={place}
              expanded={!!expandedPlaces[place.id]}
              onToggleExpanded={() => toggleExpanded(place.id)}
            />
          ))}
        </View>
      ) : (
        <View>
          <GlassCard style={styles.responsibleCard}>
            <Text style={styles.responsibleTitle}>Casino information directory</Text>
            <Text style={styles.responsibleText}>Locations, hours and occupancy are informational only. Play responsibly. Access is restricted by the age shown for each zone.</Text>
          </GlassCard>
          <View style={styles.filterWrap}>{(['All', 'Tables', 'Poker', 'Slots', 'Events'] as const).map(filter => <Chip key={filter} label={filter} active={casinoFilter === filter} onPress={() => setCasinoFilter(filter)} />)}</View>
          {visibleCasinoZones.map(zone => (
            <GlassCard key={zone.id} style={styles.casinoCard}>
              <View style={styles.casinoHeader}><View style={styles.casinoIcon}><Text style={styles.casinoIconText}>{zone.category === 'Tables' ? '♠' : zone.category === 'Poker' ? '♣' : zone.category === 'Slots' ? '7' : '★'}</Text></View><View style={styles.casinoCopy}><Text style={styles.casinoTitle}>{zone.name}</Text><Text style={styles.casinoMeta}>{zone.level}</Text></View><View style={styles.ageBadge}><Text style={styles.ageText}>{zone.minimumAge}</Text></View></View>
              <Text style={styles.casinoDescription}>{zone.description}</Text>
              <View style={styles.casinoFooter}><Text style={styles.hoursText}>{zone.hours}</Text><Text style={[styles.occupancyText, zone.occupancy === 'Busy' && styles.busyText]}>{zone.occupancy}</Text></View>
            </GlassCard>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  viewSwitch: {
    flexDirection: 'row', padding: 4, marginBottom: 16, borderRadius: 16,
    backgroundColor: palette.graphite, borderWidth: 1, borderColor: palette.divider,
  },
  viewOption: {flex: 1, minHeight: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center'},
  viewOptionActive: {backgroundColor: palette.emerald},
  viewOptionText: {color: palette.textSecondary, fontSize: 13, fontWeight: '900'},
  viewOptionTextActive: {color: palette.background},
  directoryList: {paddingBottom: 8},
  mapCard: {
    padding: 8,
    marginBottom: 16,
  },
  mapImage: {
    height: 430,
    overflow: 'hidden',
    borderRadius: 16,
  },
  previewWrap: {
    marginBottom: 14,
  },
  responsibleCard: {padding: 15, marginBottom: 12, borderColor: palette.gold},
  responsibleTitle: {color: palette.textPrimary, fontSize: 16, fontWeight: '900'},
  responsibleText: {color: palette.textSecondary, fontSize: 11, lineHeight: 17, marginTop: 6},
  filterWrap: {flexDirection: 'row', flexWrap: 'wrap', marginBottom: 5},
  casinoCard: {padding: 16, marginBottom: 11}, casinoHeader: {flexDirection: 'row', alignItems: 'center'},
  casinoIcon: {width: 42, height: 42, borderRadius: 13, backgroundColor: palette.greenGlass, alignItems: 'center', justifyContent: 'center'}, casinoIconText: {color: palette.emerald, fontSize: 20, fontWeight: '900'}, casinoCopy: {flex: 1, paddingHorizontal: 12}, casinoTitle: {color: palette.textPrimary, fontSize: 16, fontWeight: '900'}, casinoMeta: {color: palette.textSecondary, fontSize: 11, marginTop: 3}, ageBadge: {paddingHorizontal: 8, paddingVertical: 5, borderRadius: 9, borderWidth: 1, borderColor: palette.gold}, ageText: {color: palette.gold, fontSize: 9, fontWeight: '900'}, casinoDescription: {color: palette.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 13}, casinoFooter: {flexDirection: 'row', justifyContent: 'space-between', marginTop: 13, paddingTop: 12, borderTopWidth: 1, borderTopColor: palette.divider}, hoursText: {color: palette.textPrimary, fontSize: 11, fontWeight: '800'}, occupancyText: {color: palette.emerald, fontSize: 11, fontWeight: '900'}, busyText: {color: palette.gold},
});
