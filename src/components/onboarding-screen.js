import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * @param {{
 *   backLabel: string,
 *   backHref: import('expo-router').Href,
 *   title: string,
 *   description: string,
 *   children?: import('react').ReactNode,
 * }} props
 */
export function OnboardingScreen({ backLabel, backHref, title, description, children }) {
  return (
    <SafeAreaView style={onboardingStyles.screen}>
      <KeyboardAvoidingView
        style={onboardingStyles.keyboardArea}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={onboardingStyles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={onboardingStyles.content}>
            <OnboardingBack label={backLabel} href={backHref} />
            <View style={onboardingStyles.intro}>
              <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={onboardingStyles.title}>
                {title}
              </Text>
              <Text style={onboardingStyles.description}>{description}</Text>
            </View>
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** @param {{ label: string, href: import('expo-router').Href }} props */
export function OnboardingBack({ label, href }) {
  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(href);
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={goBack}
      style={({ pressed }) => [onboardingStyles.back, pressed && onboardingStyles.pressed]}
    >
      <Text style={onboardingStyles.backSymbol} aria-hidden>‹</Text>
      <Text style={onboardingStyles.backText}>{label}</Text>
    </Pressable>
  );
}

/** @param {{ label: string, onPress: () => void, disabled?: boolean, secondary?: boolean }} props */
export function OnboardingAction({ label, onPress, disabled = false, secondary = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        secondary ? onboardingStyles.secondaryButton : onboardingStyles.primaryButton,
        (disabled || pressed) && onboardingStyles.pressed,
      ]}
    >
      <Text style={secondary ? onboardingStyles.secondaryButtonText : onboardingStyles.primaryButtonText}>{label}</Text>
    </Pressable>
  );
}

export const onboardingStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8F7F4',
  },
  keyboardArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 28,
  },
  content: {
    width: '100%',
    maxWidth: 432,
    alignSelf: 'center',
  },
  back: {
    minHeight: 44,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingRight: 12,
  },
  backSymbol: {
    color: '#003D32',
    fontSize: 29,
    lineHeight: 32,
  },
  backText: {
    color: '#003D32',
    fontSize: 15,
    fontWeight: '600',
  },
  intro: {
    marginTop: 28,
    gap: 10,
  },
  title: {
    color: '#003D32',
    fontSize: 34,
    lineHeight: 39,
    letterSpacing: -0.8,
    fontWeight: '700',
  },
  description: {
    color: '#4B5563',
    fontSize: 16,
    lineHeight: 24,
  },
  field: {
    gap: 8,
    marginTop: 30,
  },
  label: {
    color: '#101820',
    fontSize: 15,
    fontWeight: '700',
  },
  input: {
    minHeight: 54,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#8A968F',
    backgroundColor: '#FFFFFF',
    color: '#101820',
    fontSize: 17,
  },
  inputFocused: {
    borderColor: '#003D32',
    borderWidth: 2,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  inputError: {
    borderColor: '#A42932',
  },
  hint: {
    fontSize: 13,
    lineHeight: 19,
    color: '#4B5563',
  },
  error: {
    color: '#A42932',
  },
  actions: {
    marginTop: 28,
    gap: 10,
  },
  primaryButton: {
    minHeight: 52,
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#003D32',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
  },
  previewNote: {
    color: '#4B5563',
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 19,
  },
  secondaryButton: {
    minHeight: 44,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  secondaryButtonText: {
    color: '#003D32',
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
