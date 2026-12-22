import { Ionicons } from "@expo/vector-icons";
import { useVideoPlayer, VideoView } from "expo-video";
import {
  createElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Image, Platform, StyleSheet, Text, View } from "react-native";
import type { ViewInstance } from "react-native";

import { useMediaOnScreen } from "@/components/product-media-visibility";
import { MavoraColors } from "@/constants/theme";

export type ProductMediaSlide = {
  type: "image" | "video";
  url: string;
};

/** How long each product image stays before the next one shows. */
export const PRODUCT_SLIDE_INTERVAL_MS = 4000;
/** A video plays up to this long, then the slideshow moves to the next item. */
export const PRODUCT_VIDEO_SLIDE_MAX_MS = 8000;

const mediaKey = (item: ProductMediaSlide) => `${item.type}:${item.url}`;

type VideoSlideProps = {
  uri: string;
  paused: boolean;
};

type WebVideoSlideProps = VideoSlideProps & {
  onEnded: () => void;
  onError: () => void;
};

const webVideoStyle = {
  width: "100%",
  height: "100%",
  objectFit: "cover" as const,
  display: "block",
};

function WebVideoSlide({
  uri,
  paused,
  onEnded,
  onError,
}: WebVideoSlideProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.playsInline = true;
    if (paused) {
      video.pause();
      return;
    }
    const playPromise = video.play();
    if (playPromise) {
      void playPromise.catch(() => {
        // Autoplay can be blocked on some platforms; the first frame still shows.
      });
    }
  }, [paused, uri]);

  return createElement("video", {
    ref: videoRef,
    src: uri,
    muted: true,
    loop: false,
    playsInline: true,
    preload: "auto",
    controls: false,
    disablePictureInPicture: true,
    onEnded,
    onError,
    style: webVideoStyle,
  });
}

function VideoSlide({ uri, paused }: VideoSlideProps) {
  const player = useVideoPlayer(uri, (instance) => {
    instance.muted = true;
    instance.loop = false;
  });

  useEffect(() => {
    try {
      if (paused) player.pause();
      else player.play();
    } catch {
      // Autoplay can be blocked on some platforms; the frame still shows.
    }
  }, [paused, player]);

  return (
    <VideoView
      player={player}
      style={styles.media}
      nativeControls={false}
      contentFit="cover"
      allowsPictureInPicture={false}
    />
  );
}

type ProductMediaSlideshowProps = {
  productId: string;
  productName: string;
  media: ProductMediaSlide[];
  accentColor?: string;
  mutedColor?: string;
};

export function ProductMediaSlideshow({
  productId,
  productName,
  media,
  accentColor = MavoraColors.primary,
  mutedColor = MavoraColors.textSecondary,
}: ProductMediaSlideshowProps) {
  const containerRef = useRef<ViewInstance | null>(null);
  const { isVisible, onLayout } = useMediaOnScreen(containerRef);
  const [loadedProductId, setLoadedProductId] = useState(productId);
  const [activeKey, setActiveKey] = useState<string | null>(
    media[0] ? mediaKey(media[0]) : null,
  );
  const [failedUrls, setFailedUrls] = useState<string[]>([]);

  if (loadedProductId !== productId) {
    setLoadedProductId(productId);
    setActiveKey(media[0] ? mediaKey(media[0]) : null);
    setFailedUrls([]);
  }

  const playableMedia = useMemo(
    () => media.filter((item) => !failedUrls.includes(item.url)),
    [media, failedUrls],
  );
  const active =
    playableMedia.find((item) => mediaKey(item) === activeKey) ??
    playableMedia[0] ??
    null;
  const activePosition = active
    ? Math.max(
        0,
        playableMedia.findIndex((item) => mediaKey(item) === activeKey),
      )
    : -1;
  const hasMultiple = playableMedia.length > 1;

  const advance = useCallback(() => {
    if (playableMedia.length < 2) return;
    setActiveKey((currentKey) => {
      const currentIndex = Math.max(
        0,
        playableMedia.findIndex((item) => mediaKey(item) === currentKey),
      );
      const next = playableMedia[(currentIndex + 1) % playableMedia.length];
      return next ? mediaKey(next) : currentKey;
    });
  }, [playableMedia]);

  const handleMediaError = useCallback((url: string) => {
    setFailedUrls((previous) =>
      previous.includes(url) ? previous : [...previous, url],
    );
  }, []);

  // The timer runs only while this card is on screen. Images change every
  // 4 seconds. Videos play first, then the card moves to the next picture.
  useEffect(() => {
    if (!isVisible || !active || playableMedia.length < 2) return;
    const delay =
      active.type === "video"
        ? PRODUCT_VIDEO_SLIDE_MAX_MS
        : PRODUCT_SLIDE_INTERVAL_MS;
    const timer = setTimeout(advance, delay);
    return () => clearTimeout(timer);
  }, [isVisible, active, playableMedia.length, advance]);

  return (
    <View
      ref={containerRef}
      onLayout={onLayout}
      style={styles.wrap}
      pointerEvents="none">
      {active ? (
        active.type === "video" ? (
          <View style={styles.media}>
            {Platform.OS === "web" ? (
              <WebVideoSlide
                key={mediaKey(active)}
                uri={active.url}
                paused={!isVisible}
                onEnded={advance}
                onError={() => handleMediaError(active.url)}
              />
            ) : (
              <VideoSlide
                key={mediaKey(active)}
                uri={active.url}
                paused={!isVisible}
              />
            )}
          </View>
        ) : (
          <Image
            source={{ uri: active.url }}
            style={styles.media}
            resizeMode="cover"
            onError={() => handleMediaError(active.url)}
          />
        )
      ) : (
        <View style={styles.placeholderContainer}>
          <View style={styles.placeholderIconBadge}>
            <Ionicons name="cube-outline" size={28} color={accentColor} />
          </View>
          <Text
            numberOfLines={1}
            style={[styles.placeholderText, { color: mutedColor }]}>
            {productName}
          </Text>
        </View>
      )}

      {active?.type === "video" ? (
        <View style={styles.videoBadge}>
          <Ionicons name="videocam" size={10} color="#FFFFFF" />
          <Text style={styles.videoBadgeText}>VIDEO</Text>
        </View>
      ) : null}

      {hasMultiple ? (
        <View style={styles.dotsRow}>
          {playableMedia.map((item, index) => (
            <View
              key={`${mediaKey(item)}-${index}`}
              style={[
                styles.dot,
                index === activePosition ? styles.dotActive : null,
              ]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
    height: "100%",
    position: "relative",
    backgroundColor: "#F5F3F0",
  },
  media: { width: "100%", height: "100%" },
  placeholderContainer: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FEF3ED",
    padding: 8,
  },
  placeholderIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
    boxShadow: "0px 1px 3px rgba(0, 0, 0, 0.08)",
  },
  placeholderText: {
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
  },
  videoBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: "rgba(35, 32, 29, 0.72)",
  },
  videoBadgeText: {
    color: "#FFFFFF",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  dotsRow: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 8,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "rgba(255, 255, 255, 0.7)",
  },
  dotActive: {
    width: 14,
    backgroundColor: "#FFFFFF",
  },
});
