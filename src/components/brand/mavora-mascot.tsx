import Svg, { Circle, Defs, LinearGradient, Line, Path, Rect, Stop } from "react-native-svg";

import { MavoraColors } from "@/constants/theme";

type MavoraMascotProps = {
  size?: number;
};

/**
 * The MAVORA order mascot: a small friendly robot in the MAVORA colors.
 * It marks every customer transaction (order cards, order placed, tracking).
 */
export function MavoraMascot({ size = 40 }: MavoraMascotProps) {
  const primary = MavoraColors.primary;
  const primaryDark = MavoraColors.primaryDark;
  const secondary = MavoraColors.secondary;

  return (
    <Svg
      accessibilityLabel="MAVORA order mascot"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none">
      <Defs>
        <LinearGradient id="mavoraMascotHead" x1="11" y1="15" x2="53" y2="51" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={primary} />
          <Stop offset="1" stopColor={primaryDark} />
        </LinearGradient>
      </Defs>

      {/* Antenna */}
      <Line x1="32" y1="16" x2="32" y2="10" stroke={primaryDark} strokeWidth="3" strokeLinecap="round" />
      <Circle cx="32" cy="8.5" r="3.4" fill={secondary} />

      {/* Ears */}
      <Rect x="5.5" y="27" width="8" height="14" rx="4" fill={primaryDark} />
      <Rect x="50.5" y="27" width="8" height="14" rx="4" fill={primaryDark} />

      {/* Body */}
      <Rect x="21" y="47" width="22" height="12" rx="6" fill={primaryDark} />
      <Circle cx="32" cy="53" r="2.4" fill="#FFFFFF" />

      {/* Head */}
      <Rect x="11" y="15" width="42" height="36" rx="15" fill="url(#mavoraMascotHead)" />

      {/* Visor */}
      <Rect x="17" y="23" width="30" height="19" rx="9.5" fill="#FFF7F1" />

      {/* Eyes */}
      <Circle cx="25.5" cy="30.5" r="3.1" fill={secondary} />
      <Circle cx="38.5" cy="30.5" r="3.1" fill={secondary} />
      <Circle cx="26.5" cy="29.5" r="0.9" fill="#FFFFFF" />
      <Circle cx="39.5" cy="29.5" r="0.9" fill="#FFFFFF" />

      {/* Smile */}
      <Path
        d="M27 36.2 C28.6 38.4 35.4 38.4 37 36.2"
        stroke={secondary}
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}
