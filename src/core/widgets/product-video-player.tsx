import { useVideoPlayer, VideoView } from "expo-video";
import { useEffect } from "react";
import type { StyleProp, ViewStyle } from "react-native";

type Props = {
  uri: string;
  style?: StyleProp<ViewStyle>;
  nativeControls?: boolean;
  contentFit?: "contain" | "cover" | "fill";
};

/**
 * Small shared player for product videos. The player is released when the
 * preview unmounts so camera/navigation stays smooth on phones.
 */
export function ProductVideoPlayer({
  uri,
  style,
  nativeControls = true,
  contentFit = "contain",
}: Props) {
  const player = useVideoPlayer(uri, (instance) => {
    instance.loop = false;
    instance.muted = false;
  });

  useEffect(() => {
    return () => {
      try {
        player.pause();
      } catch {
        // Player may already be released by expo-video.
      }
    };
  }, [player]);

  return (
    <VideoView
      player={player}
      style={style}
      nativeControls={nativeControls}
      contentFit={contentFit}
      allowsPictureInPicture={false}
    />
  );
}
