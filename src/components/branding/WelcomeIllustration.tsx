
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  G,
  Path,
  Rect,
  Text as SvgText,
} from 'react-native-svg';

import { COLORS } from '../../constants/colors';

export default function WelcomeIllustration() {
  return (
    <View style={styles.container}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 320 300"
      >
        <Circle
          cx={160}
          cy={150}
          r={112}
          fill="#C7E78B"
        />

        <Circle
          cx={160}
          cy={150}
          r={84}
          fill="#EAF8C7"
        />

        {/* Calculator */}
        <G transform="rotate(-13 105 145)">
          <Rect
            x={55}
            y={43}
            width={105}
            height={210}
            rx={14}
            fill="#192D24"
            opacity={0.12}
          />

          <Rect
            x={48}
            y={35}
            width={105}
            height={210}
            rx={14}
            fill="#263C32"
          />

          <Rect
            x={59}
            y={49}
            width={83}
            height={48}
            rx={5}
            fill="#C4D6B9"
          />

          <SvgText
            x={134}
            y={79}
            fontSize={19}
            textAnchor="end"
            fill="#192D24"
          >
            123.45
          </SvgText>

          <Rect
            x={64}
            y={107}
            width={73}
            height={14}
            rx={5}
            fill="#64786B"
          />

          {Array.from({ length: 32 }).map((_, i) => (
            <Rect
              key={i}
              x={60 + (i % 4) * 21}
              y={130 + Math.floor(i / 4) * 13}
              width={16}
              height={9}
              rx={3}
              fill={
                i === 31
                  ? COLORS.accent
                  : '#B7C9BD'
              }
            />
          ))}
        </G>

        {/* Books */}
        <G transform="rotate(13 222 176)">
          <Rect
            x={179}
            y={103}
            width={101}
            height={151}
            rx={7}
            fill={COLORS.primary}
          />

          <Rect
            x={188}
            y={108}
            width={92}
            height={137}
            rx={4}
            fill="#FFFFFF"
          />

          <Rect
            x={193}
            y={98}
            width={91}
            height={137}
            rx={6}
            fill={COLORS.accent}
          />

          <Path
            d="M207 120 H269 M207 130 H257"
            stroke={COLORS.textPrimary}
            strokeWidth={3}
            strokeLinecap="round"
          />

          <Rect
            x={208}
            y={163}
            width={61}
            height={39}
            rx={5}
            fill="#FFE6A8"
          />

          <SvgText
            x={238}
            y={187}
            fontSize={13}
            fontWeight="bold"
            textAnchor="middle"
            fill={COLORS.textPrimary}
          >
            NOTES
          </SvgText>
        </G>

        {/* Verified badge */}
        <Circle
          cx={263}
          cy={49}
          r={29}
          fill={COLORS.primary}
        />

        <Path
          d="M250 49 L259 58 L277 39"
          stroke="#FFFFFF"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Decorative accents */}
        <Path
          d="M25 70 L40 77 M45 35 L51 51 M281 220 L299 211"
          stroke={COLORS.primary}
          strokeWidth={4}
          strokeLinecap="round"
        />

        <Rect
          x={22}
          y={257}
          width={125}
          height={30}
          rx={15}
          fill="#FFFFFF"
        />

        <SvgText
          x={84}
          y={277}
          fontSize={12}
          fontWeight="bold"
          textAnchor="middle"
          fill={COLORS.primary}
        >
          100% Kampus
        </SvgText>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 320 / 300,
    maxHeight: 330,
    backgroundColor: COLORS.secondary,
    borderRadius: 28,
    overflow: 'hidden',
  },
});
