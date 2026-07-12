import React, {useState} from 'react';
import {StyleSheet, Switch, Text, TouchableOpacity, View} from 'react-native';
import type {UtilityArea} from '../../../app/guest-utility/GuestUtilityNavigator';
import {connectMedia} from '../../../assets/connect-media';
import {ImageHero} from '../../../shared/design-system/utilityCards';
import {ConfirmationModal, GlassCard, Screen} from '../../../shared/design-system/uiKit';
import {localPreferenceKeys, useLocalPreference} from '../../../shared/persistence/useLocalPreference';
import {palette} from '../../../shared/theme/visualTokens';

const shortcuts: {area: UtilityArea; icon: string; title: string; hint: string}[] = [
  {area: 'Order', icon: '▤', title: 'Mobile order', hint: 'Build a dining request'},
  {area: 'Explore', icon: '⌖', title: 'Property tools', hint: 'Map, hours and contacts'},
  {area: 'Ride', icon: '↗', title: 'Plan a ride', hint: 'Now or scheduled'},
  {area: 'Room', icon: '◐', title: 'Room scene', hint: 'Light and quiet mode'},
];

export function StayDashboard({onOpenArea}: {onOpenArea: (area: UtilityArea) => void}) {
  const [quietMode, setQuietMode] = useLocalPreference(localPreferenceKeys.quietMode, false);
  const [helpVisible, setHelpVisible] = useState(false);

  return (
    <Screen>
      <ImageHero image={connectMedia.welcomeCanvas} title="Lonestar Guest Connect Casino" subtitle="Your practical companion for every part of the stay." />
      <View style={styles.identityRow}>
        <View><Text style={styles.eyebrow}>ACTIVE STAY</Text><Text style={styles.room}>Room 1608</Text></View>
        <View style={styles.datePill}><Text style={styles.dateText}>24–29 JUN</Text></View>
      </View>
      <Text style={styles.sectionTitle}>What do you need?</Text>
      <View style={styles.shortcutGrid}>
        {shortcuts.map(shortcut => (
          <TouchableOpacity key={shortcut.area} activeOpacity={0.8} onPress={() => onOpenArea(shortcut.area)} style={styles.shortcut}>
            <Text style={styles.shortcutIcon}>{shortcut.icon}</Text>
            <Text style={styles.shortcutTitle}>{shortcut.title}</Text>
            <Text style={styles.shortcutHint}>{shortcut.hint}</Text>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>
        ))}
      </View>
      <GlassCard style={styles.statusCard}>
        <View style={styles.statusCopy}><Text style={styles.statusTitle}>Quiet mode</Text><Text style={styles.statusHint}>Pause non-essential stay notifications</Text></View>
        <Switch value={quietMode} onValueChange={setQuietMode} thumbColor={quietMode ? palette.emerald : palette.textSecondary} trackColor={{false: palette.divider, true: 'rgba(0, 242, 138, 0.35)'}} />
      </GlassCard>
      <TouchableOpacity activeOpacity={0.82} onPress={() => setHelpVisible(true)} style={styles.helpButton}>
        <View><Text style={styles.helpTitle}>Guest assistance</Text><Text style={styles.helpHint}>Send a callback request to the service desk</Text></View><Text style={styles.helpIcon}>?</Text>
      </TouchableOpacity>
      <ConfirmationModal visible={helpVisible} title="Request ready" message="Lonestar Guest Connect Casino can notify the service desk to contact room 1608." primaryLabel="Send request" secondaryLabel="Not now" onPrimary={() => setHelpVisible(false)} onClose={() => setHelpVisible(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  identityRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 18},
  eyebrow: {color: palette.emerald, fontSize: 10, fontWeight: '900', letterSpacing: 1.4},
  room: {color: palette.textPrimary, fontSize: 22, fontWeight: '900', marginTop: 4},
  datePill: {backgroundColor: palette.graphite, borderWidth: 1, borderColor: palette.divider, borderRadius: 13, paddingHorizontal: 12, paddingVertical: 9},
  dateText: {color: palette.textSecondary, fontSize: 11, fontWeight: '900'},
  sectionTitle: {color: palette.textPrimary, fontSize: 20, fontWeight: '900', marginBottom: 12},
  shortcutGrid: {flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6},
  shortcut: {width: '50%', minHeight: 148, marginBottom: 12, padding: 15, borderWidth: 1, borderColor: palette.divider, backgroundColor: palette.cardGlass, borderRadius: 18, transform: [{scale: 0.97}]},
  shortcutIcon: {color: palette.emerald, fontSize: 25, fontWeight: '900'},
  shortcutTitle: {color: palette.textPrimary, fontSize: 15, fontWeight: '900', marginTop: 12},
  shortcutHint: {color: palette.textSecondary, fontSize: 11, lineHeight: 16, marginTop: 4, paddingRight: 15},
  arrow: {position: 'absolute', right: 14, bottom: 12, color: palette.emerald, fontSize: 18},
  statusCard: {padding: 16, flexDirection: 'row', alignItems: 'center', marginTop: 4},
  statusCopy: {flex: 1, paddingRight: 12}, statusTitle: {color: palette.textPrimary, fontSize: 16, fontWeight: '900'},
  statusHint: {color: palette.textSecondary, fontSize: 12, marginTop: 4},
  helpButton: {marginTop: 12, padding: 17, borderRadius: 18, backgroundColor: palette.greenGlass, borderWidth: 1, borderColor: palette.deepGreen, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  helpTitle: {color: palette.textPrimary, fontSize: 16, fontWeight: '900'}, helpHint: {color: palette.textSecondary, fontSize: 11, marginTop: 4},
  helpIcon: {color: palette.background, backgroundColor: palette.emerald, width: 32, height: 32, lineHeight: 32, textAlign: 'center', borderRadius: 16, fontWeight: '900'},
});
