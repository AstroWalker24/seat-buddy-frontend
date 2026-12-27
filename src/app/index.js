import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { mockEntryOptions } from '../mocks/fixtures';

const assets = {
  background: require('../../assets/welcome-background.png'),
  brand: require('../../assets/seat-buddy-logo.png'),
  verify: require('../../assets/logo-1.png'),
  preferences: require('../../assets/logo-2.png'),
  connect: require('../../assets/logo-3.png'),
  google: require('../../assets/google-logo.png'),
  phone: require('../../assets/phone-logo.png'),
  privacy: require('../../assets/verified-logo.png'),
};

const colors = {
  background: '#F8F7F4',
  heading: '#003D32',
  text: '#101820',
  secondary: '#4B5563',
  white: '#FFFFFF',
  googleBorder: '#747775',
  googleText: '#1F1F1F',
  buttonBorder: '#D1D5DB',
};

const features = [
  { icon: assets.verify, label: 'Verify journey' },
  { icon: assets.preferences, label: 'Set preferences' },
  { icon: assets.connect, label: 'Connect by choice' },
];

const signInOptions = [
  {
    method: 'google',
    label: 'Continue with Google',
    icon: assets.google,
  },
  {
    method: 'phone',
    label: 'Continue with phone',
    icon: assets.phone,
  },
].filter((option) => mockEntryOptions.sign_in_methods.includes(option.method));

export default function WelcomeScreen() {
  const { width } = useWindowDimensions();
  const layoutWidth = Math.min(width, 520);
  const contentWidth = Math.max(layoutWidth - 44, 272);
  const headlineSize = width < 380 ? 30 : width < 430 ? 32 : 34;

  return (
    <View style={styles.root}>
      <Image
        source={assets.background}
        resizeMode="cover"
        pointerEvents="none"
        accessible={false}
        style={[
          styles.backgroundImage,
          Platform.select({ web: { objectFit: 'cover' } }),
        ]}
      />
      <View
        pointerEvents="none"
        style={styles.backgroundWash}
        accessibilityElementsHidden
      />

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.content, { maxWidth: Math.min(480, contentWidth + 44) }]}>
            <View style={styles.upperGroup}>
              <View style={styles.brandRow}>
                <Image
                  source={assets.brand}
                  style={styles.brandLogo}
                  resizeMode="contain"
                  accessible={false}
                />
                <Text style={styles.brandName}>Seat Buddy</Text>
              </View>

              <View style={styles.heroCopy}>
                <Text
                  style={[
                    styles.headline,
                    { fontSize: headlineSize, lineHeight: headlineSize * 1.12 },
                  ]}
                >
                  {'Find a better\nseat, together.'}
                </Text>
                <Text style={styles.heroDescription}>
                  Connect with fellow passengers to discuss berth exchanges.
                </Text>
              </View>
            </View>

            <View style={styles.lowerGroup}>
              <View style={styles.featureRow}>
                {features.map((feature) => (
                  <View key={feature.label} style={styles.featureItem}>
                    <Image
                      source={feature.icon}
                      style={styles.featureIcon}
                      resizeMode="contain"
                      accessible={false}
                    />
                    <Text style={styles.featureLabel} numberOfLines={2}>
                      {feature.label}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={styles.bottomGroup}>
                <View style={styles.signInSection}>
                  {signInOptions.map((option) => {
                    const isGoogle = option.method === 'google';

                    return (
                      <View
                        key={option.method}
                        accessibilityRole="button"
                        accessibilityState={{ disabled: true }}
                        accessibilityLabel={`${option.label}. Sign-in is not connected in this preview.`}
                        style={
                          isGoogle ? styles.googleButton : styles.phoneButton
                        }
                      >
                        <View style={styles.buttonContent}>
                          <Image
                            source={option.icon}
                            style={
                              isGoogle ? styles.googleLogo : styles.phoneLogo
                            }
                            resizeMode="contain"
                            accessible={false}
                          />
                          <Text
                            style={
                              isGoogle
                                ? styles.googleButtonText
                                : styles.phoneButtonText
                            }
                          >
                            {option.label}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                  <Link href="/choose-alias" style={styles.previewLink}>
                    Preview alias setup
                  </Link>
                </View>

                <View style={styles.privacyRow}>
                  <Image
                    source={assets.privacy}
                    style={styles.privacyIcon}
                    resizeMode="contain"
                    accessible={false}
                  />
                  <Text style={styles.privacyText}>
                    Ticket details stay private. Exchanges are voluntary;
                    reservations remain unchanged.
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  backgroundWash: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(248, 247, 244, 0.30)',
  },
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 8,
    paddingBottom: 10,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    alignSelf: 'center',
    justifyContent: 'space-between',
  },
  upperGroup: {
    gap: 20,
  },
  lowerGroup: {
    gap: 24,
  },
  brandRow: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandLogo: {
    width: 42,
    height: 44,
  },
  brandName: {
    color: colors.text,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
  },
  heroCopy: {
    alignSelf: 'flex-start',
    maxWidth: 320,
  },
  headline: {
    color: colors.heading,
    fontWeight: '700',
    letterSpacing: -0.7,
  },
  heroDescription: {
    maxWidth: 310,
    color: colors.secondary,
    fontSize: 15,
    lineHeight: 21,
    marginTop: 12,
  },
  featureRow: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  featureItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  featureIcon: {
    width: 44,
    height: 44,
  },
  featureLabel: {
    color: colors.text,
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 3,
  },
  bottomGroup: {
    gap: 14,
  },
  signInSection: {
    gap: 10,
  },
  googleButton: {
    height: 53,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.googleBorder,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneButton: {
    height: 53,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.buttonBorder,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  googleLogo: {
    width: 20,
    height: 18,
  },
  phoneLogo: {
    width: 21,
    height: 21,
  },
  googleButtonText: {
    color: colors.googleText,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  phoneButtonText: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  previewLink: {
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: colors.heading,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  privacyIcon: {
    width: 22,
    height: 22,
    flexShrink: 0,
  },
  privacyText: {
    flex: 1,
    color: colors.secondary,
    fontSize: 12,
    lineHeight: 17,
  },
});
