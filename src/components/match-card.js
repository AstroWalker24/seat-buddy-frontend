import { StyleSheet, Text, View } from 'react-native';

import { berthLabel } from '../utils/journey-display';

/** @param {{ match: import('../preview/matches').PreviewMatch, children?: import('react').ReactNode }} props */
export function MatchCard({ match, children }) {
  const { profile_alias: alias, overlap_origin: origin, overlap_destination: destination } = match;

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View aria-hidden style={styles.avatar}>
          <Text style={styles.initial}>{alias[0].toUpperCase()}</Text>
        </View>
        <Text accessibilityRole="header" style={styles.alias}>{alias}</Text>
      </View>
      <View style={styles.berths}>
        <View style={styles.berth}>
          <Text style={styles.caption}>Current berth</Text>
          <Text style={styles.berthValue}>{berthLabel(match.current_berth_type)}</Text>
        </View>
        <View style={styles.berth}>
          <Text style={styles.caption}>Looking for</Text>
          <Text style={styles.berthValue}>{match.desired_berth_types.map(berthLabel).join(', ')}</Text>
        </View>
      </View>
      <View style={styles.overlap}>
        <Text style={styles.caption}>Shared route</Text>
        <Text style={styles.berthValue}>{origin.station_code} → {destination.station_code}</Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#CDD7CF',
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 36,
    minHeight: 36,
    borderRadius: 18,
    backgroundColor: '#EAF0EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    color: '#003D32',
    fontSize: 16,
    fontWeight: '700',
  },
  alias: {
    flex: 1,
    color: '#101820',
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '700',
  },
  berths: {
    flexDirection: 'row',
    gap: 12,
  },
  berth: {
    flex: 1,
    gap: 3,
  },
  caption: {
    color: '#4B5563',
    fontSize: 13,
    lineHeight: 18,
  },
  berthValue: {
    color: '#101820',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  overlap: {
    borderTopWidth: 1,
    borderTopColor: '#E1E7E2',
    paddingTop: 9,
    gap: 3,
  },
});
