import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { MavoraMark, MavoraWordmark } from "@/components/brand/mavora-logo";
import { MavoraColors } from "@/constants/theme";

const web = Platform.OS === "web";
const nativeDriver = !web;

const businessTypes: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { label: "Food and drinks", icon: "restaurant-outline" },
  { label: "Grocery and retail", icon: "storefront-outline" },
  { label: "Pharmacy and health", icon: "medkit-outline" },
  { label: "Hardware and construction", icon: "hammer-outline" },
  { label: "Clothing and apparel", icon: "shirt-outline" },
  { label: "Electronics and gadgets", icon: "phone-portrait-outline" },
  { label: "Beauty and personal care", icon: "sparkles-outline" },
  { label: "Pet supplies", icon: "paw-outline" },
  { label: "Auto parts and motor shop", icon: "car-sport-outline" },
  { label: "Furniture and home", icon: "bed-outline" },
  { label: "School and office supplies", icon: "school-outline" },
  { label: "Sports and fitness", icon: "barbell-outline" },
  { label: "Jewelry and accessories", icon: "diamond-outline" },
  { label: "Farm and agriculture", icon: "leaf-outline" },
  { label: "Water refilling and drinks", icon: "water-outline" },
  { label: "Vape and smoke shop", icon: "cloud-outline" },
  { label: "General products", icon: "cube-outline" },
];

type SplashIntroProps = {
  onFinish(): void;
};

/**
 * Short animated intro shown before the landing page.
 * The MAVORA mark pops in, two rings pulse out, the wordmark rises and a
 * progress bar fills. Tap anywhere to skip.
 */
export function SplashIntro({ onFinish }: SplashIntroProps) {
  const { width, height } = useWindowDimensions();
  const compact = width < 520 || height < 720;
  const tiny = width < 360;
  const iconSize = tiny ? 22 : compact ? 24 : 27;
  const iconGap = tiny ? 5 : compact ? 6 : 8;
  const iconsMaxWidth = Math.min(width - 40, compact ? 292 : 340);

  const [fade] = useState(() => new Animated.Value(0));
  const [markScale] = useState(() => new Animated.Value(0.55));
  const [markFade] = useState(() => new Animated.Value(0));
  const [copyFade] = useState(() => new Animated.Value(0));
  const [copySlide] = useState(() => new Animated.Value(18));
  const [iconsFade] = useState(() => new Animated.Value(0));
  const [iconsSlide] = useState(() => new Animated.Value(12));
  const [ringOne] = useState(() => new Animated.Value(0));
  const [ringTwo] = useState(() => new Animated.Value(0));
  const [bar] = useState(() => new Animated.Value(0));
  const doneRef = useRef(false);
  const finishRef = useRef<() => void>(() => {});

  useEffect(() => {
    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      Animated.timing(fade, {
        toValue: 0,
        duration: 360,
        useNativeDriver: nativeDriver,
      }).start(() => onFinish());
    };
    finishRef.current = finish;

    const entrance = Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 300, useNativeDriver: nativeDriver }),
      Animated.spring(markScale, {
        toValue: 1,
        delay: 120,
        speed: 9,
        bounciness: 13,
        useNativeDriver: nativeDriver,
      }),
      Animated.timing(markFade, {
        toValue: 1,
        duration: 380,
        delay: 120,
        useNativeDriver: nativeDriver,
      }),
      Animated.timing(copyFade, {
        toValue: 1,
        duration: 500,
        delay: 380,
        useNativeDriver: nativeDriver,
      }),
      Animated.timing(copySlide, {
        toValue: 0,
        duration: 560,
        delay: 380,
        useNativeDriver: nativeDriver,
      }),
      Animated.timing(iconsFade, {
        toValue: 1,
        duration: 520,
        delay: 620,
        useNativeDriver: nativeDriver,
      }),
      Animated.timing(iconsSlide, {
        toValue: 0,
        duration: 520,
        delay: 620,
        useNativeDriver: nativeDriver,
      }),
      Animated.timing(bar, {
        toValue: 1,
        duration: 1900,
        delay: 320,
        useNativeDriver: nativeDriver,
      }),
    ]);
    entrance.start();

    const ringLoop = (value: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(value, {
            toValue: 1,
            duration: 1700,
            useNativeDriver: nativeDriver,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration: 0,
            useNativeDriver: nativeDriver,
          }),
        ]),
      );

    const rings = Animated.parallel([
      ringLoop(ringOne, 0),
      ringLoop(ringTwo, 700),
    ]);
    rings.start();

    const timer = setTimeout(finish, 2600);
    return () => {
      clearTimeout(timer);
      entrance.stop();
      rings.stop();
    };
  }, [
    bar,
    copyFade,
    copySlide,
    fade,
    iconsFade,
    iconsSlide,
    markFade,
    markScale,
    onFinish,
    ringOne,
    ringTwo,
  ]);

  const ringStyle = (value: Animated.Value) => ({
    transform: [
      { scale: value.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.7] }) },
    ],
    opacity: value.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] }),
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Skip intro"
      onPress={() => finishRef.current()}
      style={styles.page}>
      <View pointerEvents="none" style={styles.glowTop} />
      <View pointerEvents="none" style={styles.glowBottom} />

      <Animated.View style={[styles.content, { opacity: fade }]}>
        <View style={styles.markStage}>
          <Animated.View style={[styles.ring, ringStyle(ringOne)]} />
          <Animated.View style={[styles.ring, styles.ringSecond, ringStyle(ringTwo)]} />
          <Animated.View
            style={[
              styles.markWrap,
              { opacity: markFade, transform: [{ scale: markScale }] },
            ]}>
            <MavoraMark size={compact ? 84 : 118} />
          </Animated.View>
        </View>

        <Animated.View
          style={[
            styles.copy,
            { opacity: copyFade, transform: [{ translateY: copySlide }] },
          ]}>
          <MavoraWordmark size={compact ? 32 : 42} />

          <Animated.View
            accessibilityLabel="Business types on MAVORA"
            style={[
              styles.businessRow,
              {
                maxWidth: iconsMaxWidth,
                gap: iconGap,
                opacity: iconsFade,
                transform: [{ translateY: iconsSlide }],
              },
            ]}>
            {businessTypes.map((item) => (
              <View
                key={item.label}
                accessibilityLabel={item.label}
                style={[
                  styles.businessChip,
                  {
                    width: iconSize + 12,
                    height: iconSize + 12,
                    borderRadius: (iconSize + 12) / 2,
                  },
                ]}>
                <Ionicons
                  name={item.icon}
                  size={iconSize * 0.58}
                  color={MavoraColors.primary}
                />
              </View>
            ))}
          </Animated.View>

          <Text style={styles.tagline}>Your local market, on your phone</Text>
        </Animated.View>

        <View style={styles.barTrack}>
          <Animated.View
            style={[
              styles.barFill,
              {
                transform: [
                  {
                    scaleX: bar.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 1],
                    }),
                  },
                ],
              },
            ]}
          />
        </View>
      </Animated.View>

      <Text style={styles.skipHint}>Tap anywhere to skip</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    backgroundColor: MavoraColors.background,
    overflow: "hidden",
  },
  glowTop: {
    position: "absolute",
    width: 420,
    height: 420,
    borderRadius: 210,
    top: -180,
    right: -140,
    backgroundColor: "rgba(232, 98, 44, 0.08)",
  },
  glowBottom: {
    position: "absolute",
    width: 360,
    height: 360,
    borderRadius: 180,
    bottom: -170,
    left: -120,
    backgroundColor: "rgba(31, 122, 92, 0.08)",
  },
  content: { alignItems: "center", gap: 22 },
  markStage: {
    width: 200,
    height: 200,
    alignItems: "center",
    justifyContent: "center",
  },
  ring: {
    position: "absolute",
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 2,
    borderColor: MavoraColors.primary,
  },
  ringSecond: {
    width: 210,
    height: 210,
    borderRadius: 105,
    borderColor: MavoraColors.secondary,
  },
  markWrap: {
    ...Platform.select({
      web: { boxShadow: "0px 22px 50px rgba(232, 98, 44, 0.28)" },
      default: {
        shadowColor: "#E8622C",
        shadowOpacity: 0.28,
        shadowRadius: 24,
        shadowOffset: { width: 0, height: 14 },
        elevation: 10,
      },
    }),
  },
  copy: { alignItems: "center", gap: 8 },
  businessRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  businessChip: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#EFE8E1",
    backgroundColor: "rgba(255, 255, 255, 0.86)",
  },
  tagline: {
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },
  barTrack: {
    width: 168,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#EFE8E1",
    overflow: "hidden",
  },
  barFill: {
    flex: 1,
    borderRadius: 2,
    backgroundColor: MavoraColors.primary,
  },
  skipHint: {
    position: "absolute",
    bottom: 28,
    color: "#B8AFA6",
    fontSize: 11,
  },
});
