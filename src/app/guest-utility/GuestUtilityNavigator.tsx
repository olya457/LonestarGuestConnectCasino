import React, {useState} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {StayOperationsCenter} from '../../features/utility-center/screens/StayOperationsCenter';
import {MobileOrderWorkspace} from '../../features/mobile-order/screens/MobileOrderWorkspace';
import {PropertyExplorer} from '../../features/property-explorer/screens/PropertyExplorer';
import {RideScheduler} from '../../features/ride-planner/screens/RideScheduler';
import {RoomEnvironmentPanel} from '../../features/room-environment/screens/RoomEnvironmentPanel';
import {platformInsets} from '../../shared/design-system/uiKit';
import {palette} from '../../shared/theme/visualTokens';

export type UtilityArea = 'Today' | 'Order' | 'Explore' | 'Ride' | 'Room';

const navigationItems: {key: UtilityArea; label: string; icon: string}[] = [
  {key: 'Today', label: 'Today', icon: '⌂'},
  {key: 'Order', label: 'Order', icon: '▤'},
  {key: 'Explore', label: 'Explore', icon: '⌖'},
  {key: 'Ride', label: 'Ride', icon: '↗'},
  {key: 'Room', label: 'Room', icon: '◐'},
];

export function GuestUtilityNavigator() {
  const [activeArea, setActiveArea] = useState<UtilityArea>('Today');

  const contentByArea: Record<UtilityArea, React.ReactNode> = {
    Today: <StayOperationsCenter onOpenArea={setActiveArea} />,
    Order: <MobileOrderWorkspace />,
    Explore: <PropertyExplorer />,
    Ride: <RideScheduler />,
    Room: <RoomEnvironmentPanel />,
  };

  return (
    <View style={styles.root}>
      {contentByArea[activeArea]}
      <View style={styles.navigationDock}>
        {navigationItems.map(item => {
          const selected = item.key === activeArea;
          return (
            <TouchableOpacity
              key={item.key}
              accessibilityRole="button"
              accessibilityState={{selected}}
              activeOpacity={0.78}
              onPress={() => setActiveArea(item.key)}
              style={[styles.navigationItem, selected && styles.navigationItemSelected]}>
              <Text style={[styles.navigationIcon, selected && styles.navigationIconSelected]}>
                {item.icon}
              </Text>
              <Text style={[styles.navigationLabel, selected && styles.navigationLabelSelected]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: palette.background},
  navigationDock: {
    position: 'absolute', left: 14, right: 14, bottom: platformInsets.navBottom,
    height: 72, padding: 7, borderRadius: 22, flexDirection: 'row',
    backgroundColor: 'rgba(17, 23, 21, 0.96)', borderWidth: 1,
    borderColor: 'rgba(244, 255, 248, 0.12)', elevation: 10,
    shadowColor: palette.emerald, shadowOpacity: 0.16, shadowRadius: 24,
    shadowOffset: {width: 0, height: 10},
  },
  navigationItem: {flex: 1, borderRadius: 16, alignItems: 'center', justifyContent: 'center', gap: 3},
  navigationItemSelected: {backgroundColor: palette.greenGlass},
  navigationIcon: {color: palette.mutedText, fontSize: 20, fontWeight: '900'},
  navigationIconSelected: {color: palette.emerald},
  navigationLabel: {color: palette.mutedText, fontSize: 10, fontWeight: '800'},
  navigationLabelSelected: {color: palette.textPrimary},
});
