import React, {useState} from 'react';
import {
  ImageBackground,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {connectMedia} from '../../../assets/connect-media';
import {palette} from '../../../shared/theme/visualTokens';
import {
  PrimaryGreenButton,
  PremiumDarkBackground,
  SecondaryGraphiteButton,
} from '../../../shared/design-system/uiKit';

const pages = [
  {
    title: 'One Stay Workspace',
    subtitle:
      'Lonestar Guest Connect Casino keeps room status and essential stay tools in one clear workspace.',
    image: connectMedia.welcomeCanvas,
  },
  {
    title: 'Build a Request',
    subtitle:
      'Filter dining options, review details, and prepare a mobile request from your phone.',
    image: connectMedia.requestCanvas,
  },
  {
    title: 'Navigate the Property',
    subtitle:
      'Switch between a visual route board and a complete directory with hours and contacts.',
    image: connectMedia.directoryCanvas,
  },
  {
    title: 'Plan Around You',
    subtitle:
      'Schedule a ride, tune the room scene, and store useful preferences for your stay.',
    image: connectMedia.roomToolsCanvas,
  },
];

export function WelcomeUtilityTour({onFinish}: {onFinish: () => void}) {
  const [index, setIndex] = useState(0);
  const page = pages[index];
  const isLast = index === pages.length - 1;

  const handleNext = () => {
    if (isLast) {
      onFinish();
      return;
    }

    setIndex(current => current + 1);
  };

  return (
    <PremiumDarkBackground>
      <ImageBackground source={page.image} resizeMode="cover" style={styles.image}>
        <View style={styles.shade} />
        <TouchableOpacity activeOpacity={0.82} onPress={onFinish} style={styles.skip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
        <View style={styles.panel}>
          <View style={styles.indicatorRow}>
            {pages.map(item => (
              <View
                key={item.title}
                style={[
                  styles.indicator,
                  item.title === page.title && styles.indicatorActive,
                ]}
              />
            ))}
          </View>
          <Text style={styles.title}>{page.title}</Text>
          <Text style={styles.subtitle}>{page.subtitle}</Text>
          <View style={styles.actions}>
            {index > 0 ? (
              <SecondaryGraphiteButton
                title="Back"
                onPress={() => setIndex(current => current - 1)}
                style={styles.actionButton}
              />
            ) : null}
            <PrimaryGreenButton
              title={isLast ? 'Open utility hub' : 'Continue'}
              onPress={handleNext}
              style={styles.actionButton}
            />
          </View>
        </View>
      </ImageBackground>
    </PremiumDarkBackground>
  );
}

const styles = StyleSheet.create({
  image: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'android' ? 30 : 20,
    paddingBottom: Platform.OS === 'android' ? 30 : 26,
    justifyContent: 'flex-end',
  },
  shade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.44)',
  },
  skip: {
    position: 'absolute',
    top: Platform.OS === 'android' ? 34 : 54,
    right: 18,
    minHeight: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    backgroundColor: 'rgba(17, 23, 21, 0.74)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipText: {
    color: palette.textPrimary,
    fontSize: 13,
    fontWeight: '800',
  },
  panel: {
    backgroundColor: 'rgba(18, 24, 22, 0.88)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 138, 0.18)',
    padding: 20,
  },
  indicatorRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
  },
  indicator: {
    height: 6,
    width: 24,
    borderRadius: 3,
    backgroundColor: palette.divider,
  },
  indicatorActive: {
    width: 42,
    backgroundColor: palette.emerald,
  },
  title: {
    color: palette.textPrimary,
    fontSize: 31,
    lineHeight: 37,
    fontWeight: '900',
  },
  subtitle: {
    color: palette.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 9,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22,
  },
  actionButton: {
    flex: 1,
  },
});
