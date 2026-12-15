import { useEffect, useRef } from "react";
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

type SplashIntroProps = {
  onFinish(): void;
};

/**
 * Short animated intro shown before the landing page.
 * The MAVORA mark pops in, two rings pulse out, the wordmark rises and a
 * progress bar fills. Tap anywhere to skip.
 */
export function SplashIntro({ onFinish }: SplashIntroProps) {
  const { width } = useWindowDimensions();
  const compact = width < 520;

  const fade = useRef(new Animated.Value(0)).current;
  const markScale = useRef(new Animated.Value(0.55)).current;
  const markFade = useRef(new Animated.Value(0)).current;
  const copyFade = useRef(new Animated.Value(0)).current;
  const copySlide = useRef(new Animated.Value(18)).current;
  const ringOne = useRef(new Animated.Value(0)).current;
  const ringTwo = useRef(new Animated.Value(0)).current;
  const bar = useRef(new Animated.Value(0)).current;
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
            <MavoraMark size={compact ? 96 : 118} />
          </Animated.View>
        </View>

        <Animated.View
          style={[
            styles.copy,
            { opacity: copyFade, transform: [{ translateY: copySlide }] },
          ]}>
          <MavoraWordmark size={compact ? 34 : 42} />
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
  content: { alignItems: "center", gap: 26 },
  markStage: {
    width: 220,
    height: 220,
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
  copy: { alignItems: "center", gap: 6 },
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
