import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { MavoraColors } from '@/constants/theme';

type FeatureScreenProps = {
  title: string;
  description: string;
  accent?: string;
  links?: { label: string; href: '/' | '/sign-in' | '/products' | '/stores' | '/security' }[];
};

export function FeatureScreen({ title, description, accent = MavoraColors.primary, links = [] }: FeatureScreenProps) {
  return (
    <View style={styles.container}>
      <Text style={[styles.eyebrow, { color: accent }]}>MAVORA</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {links.map((link) => (
        <Link key={link.href} href={link.href} style={[styles.link, { color: accent }]}>
          {link.label}
        </Link>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: MavoraColors.background },
  eyebrow: { fontSize: 12, fontWeight: '800', letterSpacing: 1.5, marginBottom: 12 },
  title: { color: MavoraColors.textPrimary, fontSize: 30, fontWeight: '700', marginBottom: 10 },
  description: { color: MavoraColors.textSecondary, fontSize: 16, lineHeight: 24, maxWidth: 600, marginBottom: 20 },
  link: { fontWeight: '700', marginTop: 10 },
});
