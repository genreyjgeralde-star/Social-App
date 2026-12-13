import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet } from "react-native";
import Svg, {
  Path,
  Circle,
  Ellipse,
  G,
  Defs,
  LinearGradient,
  Stop,
  Filter,
  FeGaussianBlur,
  FeOffset,
  FeMerge,
  FeMergeNode,
  Line,
} from "react-native-svg";
import { colors } from "../theme/colors";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedG = Animated.createAnimatedComponent(G);

interface DodoLogoProps {
  size?: number;
  animate?: boolean;
  style?: any;
}

export const DodoLogo: React.FC<DodoLogoProps> = ({
  size = 56,
  animate = true,
  style,
}) => {
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const headTiltAnim = useRef(new Animated.Value(0)).current;
  const wingFlapAnim = useRef(new Animated.Value(0)).current;
  const legAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animate) return;

    // Floating animation
    Animated.loop(
      Animated.timing(floatAnim, {
        toValue: 1,
        duration: 3000,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
    ).start();

    // Gentle bounce
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // Subtle rotation sway
    Animated.loop(
      Animated.sequence([
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 4000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 4000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // Pulse glow
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // Head tilt
    Animated.loop(
      Animated.sequence([
        Animated.timing(headTiltAnim, {
          toValue: 1,
          duration: 2500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(headTiltAnim, {
          toValue: 0,
          duration: 2500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // Wing flap
    Animated.loop(
      Animated.sequence([
        Animated.timing(wingFlapAnim, {
          toValue: 1,
          duration: 800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(wingFlapAnim, {
          toValue: 0,
          duration: 800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // Leg sway
    Animated.loop(
      Animated.sequence([
        Animated.timing(legAnim, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(legAnim, {
          toValue: -1,
          duration: 750,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(legAnim, {
          toValue: 0,
          duration: 750,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    return () => {
      bounceAnim.stopAnimation();
      rotateAnim.stopAnimation();
      floatAnim.stopAnimation();
      pulseAnim.stopAnimation();
      headTiltAnim.stopAnimation();
      wingFlapAnim.stopAnimation();
      legAnim.stopAnimation();
    };
  }, [
    animate,
    bounceAnim,
    rotateAnim,
    floatAnim,
    pulseAnim,
    headTiltAnim,
    wingFlapAnim,
    legAnim,
  ]);

  const sizeValue = size;

  // Derived animated values
  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-8, 8],
  });

  const translateYBounce = bounceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -12],
  });

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["-5deg", "5deg"],
  });

  const scale = pulseAnim.interpolate({
    inputRange: [1, 1.15],
    outputRange: [1, 1.08],
  });

  const headTilt = headTiltAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["-8deg", "8deg"],
  });

  const wingRotation = wingFlapAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "-25deg"],
  });

  const legRotation = legAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ["-6deg", "0deg", "6deg"],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        { width: sizeValue, height: sizeValue },
        style,
        {
          transform: [
            { translateY },
            { translateY: translateYBounce },
            { rotate },
            { scale },
          ],
        },
      ]}
    >
      <Svg width={sizeValue} height={sizeValue} viewBox="0 0 100 100">
        <Defs>
          {/* Glow filter for magical aura */}
          <Filter id="glow">
            <FeGaussianBlur stdDeviation="3" result="coloredBlur" />
            <FeOffset dx="0" dy="0" />
            <FeMerge>
              <FeMergeNode in="coloredBlur" />
              <FeMergeNode in="SourceGraphic" />
            </FeMerge>
          </Filter>

          {/* Soft shadow */}
          <Filter id="softShadow">
            <FeGaussianBlur stdDeviation="4" result="shadow" />
            <FeOffset dx="0" dy="4" />
            <FeMerge>
              <FeMergeNode in="shadow" />
              <FeMergeNode in="SourceGraphic" />
            </FeMerge>
          </Filter>

          {/* Iridescent gradient for body */}
          <LinearGradient id="bodyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop
              offset="0%"
              stopColor={colors?.primary || "#4A90D9"}
              stopOpacity="1"
            />
            <Stop offset="50%" stopColor="#5B8DEF" stopOpacity="1" />
            <Stop offset="100%" stopColor="#3B7BD8" stopOpacity="1" />
          </LinearGradient>

          {/* Warm gradient for beak */}
          <LinearGradient id="beakGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#FFB347" stopOpacity="1" />
            <Stop offset="50%" stopColor="#FF8C00" stopOpacity="1" />
            <Stop offset="100%" stopColor="#E67300" stopOpacity="1" />
          </LinearGradient>

          {/* Eye gradient */}
          <LinearGradient id="eyeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#1A1A2E" stopOpacity="1" />
            <Stop offset="100%" stopColor="#0F0F1A" stopOpacity="1" />
          </LinearGradient>

          {/* Leg gradient */}
          <LinearGradient id="legGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#FF6B35" stopOpacity="1" />
            <Stop offset="100%" stopColor="#D63031" stopOpacity="1" />
          </LinearGradient>
        </Defs>

        {/* Magical aura glow behind dodo */}
        <Circle
          cx="50"
          cy="55"
          r="42"
          fill="url(#bodyGradient)"
          opacity="0.15"
          filter="url(#glow)"
        >
          <animate
            attributeName="r"
            values="38;45;38"
            dur="4s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="0.1;0.2;0.1"
            dur="4s"
            repeatCount="indefinite"
          />
        </Circle>

        {/* Sparkle particles */}
        <G>
          {[1, 2, 3, 4, 5].map((i) => (
            <AnimatedCircle
              key={i}
              cx={20 + i * 15 + Math.sin(Date.now() / 1000 + i) * 8}
              cy={30 + Math.cos(Date.now() / 800 + i) * 10}
              r={1.5}
              fill="#FFD700"
              opacity="0.8"
            >
              <animate
                attributeName="opacity"
                values="0.3;1;0.3"
                dur={`${2 + i * 0.5}s`}
                repeatCount="indefinite"
              />
              <animate
                attributeName="r"
                values="1;2.5;1"
                dur={`${2 + i * 0.3}s`}
                repeatCount="indefinite"
              />
            </AnimatedCircle>
          ))}
        </G>

        {/* Shadow */}
        <Ellipse
          cx="50"
          cy="88"
          rx="28"
          ry="6"
          fill="#000"
          opacity="0.15"
          filter="url(#softShadow)"
        >
          <animate
            attributeName="rx"
            values="28;32;28"
            dur="3s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="ry"
            values="6;4;6"
            dur="3s"
            repeatCount="indefinite"
          />
        </Ellipse>

        {/* Body - Main body with gradient */}
        <AnimatedG
          style={{
            transform: [{ translateY: translateYBounce }, { scale }],
          }}
        >
          <Ellipse
            cx="50"
            cy="58"
            rx="30"
            ry="26"
            fill="url(#bodyGradient)"
            filter="url(#softShadow)"
          >
            <animate
              attributeName="ry"
              values="26;24;26"
              dur="3s"
              repeatCount="indefinite"
            />
          </Ellipse>

          {/* Belly highlight */}
          <Ellipse cx="50" cy="64" rx="18" ry="14" fill="#5DADE2" opacity="0.4">
            <animate
              attributeName="ry"
              values="14;12;14"
              dur="3s"
              repeatCount="indefinite"
            />
          </Ellipse>

          {/* White belly patch */}
          <Path
            d="M32 60 Q50 72 68 60 Q68 52 50 48 Q32 52 32 60"
            fill="#EBF5FB"
            opacity="0.7"
          >
            <animate
              attributeName="d"
              values="M32 60 Q50 72 68 60 Q68 52 50 48 Q32 52 32 60; M32 62 Q50 74 68 62 Q68 54 50 50 Q32 54 32 62; M32 60 Q50 72 68 60 Q68 52 50 48 Q32 52 32 60"
              dur="3s"
              repeatCount="indefinite"
            />
          </Path>
        </AnimatedG>

        {/* Left Wing - Animated */}
        <AnimatedG
          style={{
            transform: [{ translateX: -5 }, { rotate: wingRotation }],
            transformOrigin: "70 50",
          }}
        >
          <Path
            d="M42 48 Q25 35 20 50 Q30 55 42 55 Q48 50 42 48"
            fill="url(#bodyGradient)"
            opacity="0.85"
            stroke="#3B7BD8"
            strokeWidth="0.5"
          >
            <animate
              attributeName="d"
              values="M42 48 Q25 35 20 50 Q30 55 42 55 Q48 50 42 48; M40 46 Q22 32 18 48 Q28 52 40 52 Q46 48 42 46; M42 48 Q25 35 20 50 Q30 55 42 55 Q48 50 42 48"
              dur="1.6s"
              repeatCount="indefinite"
            />
          </Path>
        </AnimatedG>

        {/* Right Wing - Animated (mirrored) */}
        <AnimatedG
          style={{
            transform: [{ translateX: 5 }, { rotate: wingRotation }],
            transformOrigin: "30 50",
          }}
        >
          <Path
            d="M58 48 Q75 35 80 50 Q70 55 58 55 Q52 50 58 48"
            fill="url(#bodyGradient)"
            opacity="0.85"
            stroke="#3B7BD8"
            strokeWidth="0.5"
          >
            <animate
              attributeName="d"
              values="M58 48 Q75 35 80 50 Q70 55 58 55 Q52 50 58 48; M60 46 Q78 32 82 48 Q72 52 60 52 Q54 48 58 48; M58 48 Q75 35 80 50 Q70 55 58 55 Q52 50 58 48"
              dur="1.6s"
              repeatCount="indefinite"
            />
          </Path>
        </AnimatedG>

        {/* Tail feathers */}
        <G>
          <Path
            d="M50 82 Q55 90 60 85 Q50 88 40 85 Q45 82 50 82"
            fill="#2C5F8A"
            opacity="0.8"
          >
            <animate
              attributeName="d"
              values="M50 82 Q55 90 60 85 Q50 88 40 85 Q45 82 50 82; M50 82 Q56 92 62 87 Q50 90 38 87 Q44 84 50 82; M50 82 Q55 90 60 85 Q50 88 40 85 Q45 82 50 82"
              dur="2.5s"
              repeatCount="indefinite"
            />
          </Path>
        </G>

        {/* Head - Animated tilt */}
        <AnimatedG
          style={{
            transform: [{ translateX: -2 }, { rotate: headTilt }],
            transformOrigin: "50 42",
          }}
        >
          {/* Head */}
          <Ellipse
            cx="50"
            cy="36"
            rx="22"
            ry="20"
            fill="url(#bodyGradient)"
            filter="url(#softShadow)"
          >
            <animate
              attributeName="ry"
              values="20;18;20"
              dur="3s"
              repeatCount="indefinite"
            />
          </Ellipse>

          {/* Forehead highlight */}
          <Ellipse cx="50" cy="28" rx="14" ry="8" fill="#7BB3E6" opacity="0.5">
            <animate
              attributeName="ry"
              values="8;6;8"
              dur="3s"
              repeatCount="indefinite"
            />
          </Ellipse>

          {/* Eye - Left (larger, expressive) */}
          <G>
            <Ellipse
              cx="38"
              cy="32"
              rx="7"
              ry="8"
              fill="url(#eyeGradient)"
              filter="url(#glow)"
            >
              <animate
                attributeName="ry"
                values="8;2;8;8"
                dur="4s"
                repeatCount="indefinite"
                keyTimes="0;0.1;0.15;1"
              />
            </Ellipse>

            {/* Eye highlight */}
            <Circle cx="35" cy="29" r="2.5" fill="#FFFFFF" opacity="0.9">
              <animate
                attributeName="r"
                values="2.5;0.5;2.5"
                dur="4s"
                repeatCount="indefinite"
                begin="0.1s"
              />
            </Circle>

            {/* Pupil reflection */}
            <Circle cx="40" cy="34" r="1.5" fill="#4AA3F5" opacity="0.7">
              <animate
                attributeName="opacity"
                values="0.7;0.3;0.7"
                dur="3s"
                repeatCount="indefinite"
              />
            </Circle>
          </G>

          {/* Eye - Right */}
          <G>
            <Ellipse
              cx="62"
              cy="32"
              rx="7"
              ry="8"
              fill="url(#eyeGradient)"
              filter="url(#glow)"
            >
              <animate
                attributeName="ry"
                values="8;2;8;8"
                dur="4s"
                repeatCount="indefinite"
                begin="0.05s"
              />
            </Ellipse>

            {/* Eye highlight */}
            <Circle cx="59" cy="29" r="2.5" fill="#FFFFFF" opacity="0.9">
              <animate
                attributeName="r"
                values="2.5;0.5;2.5"
                dur="4s"
                repeatCount="indefinite"
                begin="0.15s"
              />
            </Circle>

            {/* Pupil reflection */}
            <Circle cx="64" cy="34" r="1.5" fill="#4AA3F5" opacity="0.7">
              <animate
                attributeName="opacity"
                values="0.7;0.3;0.7"
                dur="3s"
                repeatCount="indefinite"
              />
            </Circle>
          </G>

          {/* Eyebrow ridges - expressive */}
          <Path
            d="M30 26 Q38 20 38 28"
            stroke="#1A1A2E"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            opacity="0.6"
          >
            <animate
              attributeName="d"
              values="M30 26 Q38 20 38 28; M30 26 Q38 18 38 26; M30 26 Q38 20 38 28"
              dur="4s"
              repeatCount="indefinite"
            />
          </Path>

          <Path
            d="M70 26 Q62 20 62 28"
            stroke="#1A1A2E"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            opacity="0.6"
          >
            <animate
              attributeName="d"
              values="M70 26 Q62 20 62 28; M70 26 Q62 18 62 26; M70 26 Q62 20 62 28"
              dur="4s"
              repeatCount="indefinite"
              begin="0.1s"
            />
          </Path>

          {/* Beak - animated */}
          <AnimatedG
            style={{
              transform: [{ translateY: 2 }],
              transformOrigin: "50 50",
            }}
          >
            {/* Upper beak */}
            <Path
              d="M50 46 Q50 40 58 48 Q50 52 50 46"
              fill="url(#beakGradient)"
              filter="url(#softShadow)"
            >
              <animate
                attributeName="d"
                values="M50 46 Q50 40 58 48 Q50 52 50 46; M50 46 Q50 38 60 48 Q50 54 50 46; M50 46 Q50 40 58 48 Q50 52 50 46"
                dur="2s"
                repeatCount="indefinite"
              />
            </Path>

            {/* Lower beak */}
            <Path
              d="M50 50 Q50 54 56 52 Q50 54 50 50"
              fill="#D63031"
              opacity="0.8"
            >
              <animate
                attributeName="d"
                values="M50 50 Q50 54 56 52 Q50 54 50 50; M50 50 Q50 56 58 54 Q50 56 50 50; M50 50 Q50 54 56 52 Q50 54 50 50"
                dur="2s"
                repeatCount="indefinite"
              />
            </Path>

            {/* Nostrils */}
            <Circle cx="53" cy="45" r="1.2" fill="#1A1A2E" opacity="0.7" />
            <Circle cx="47" cy="45" r="1.2" fill="#1A1A2E" opacity="0.7" />
          </AnimatedG>

          {/* Cheek blush */}
          <Circle cx="30" cy="42" r="6" fill="#FFB3BA" opacity="0.3">
            <animate
              attributeName="r"
              values="6;8;6"
              dur="3s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0.3;0.5;0.3"
              dur="3s"
              repeatCount="indefinite"
            />
          </Circle>
          <Circle cx="70" cy="42" r="6" fill="#FFB3BA" opacity="0.3">
            <animate
              attributeName="r"
              values="6;8;6"
              dur="3s"
              repeatCount="indefinite"
              begin="0.5s"
            />
            <animate
              attributeName="opacity"
              values="0.3;0.5;0.3"
              dur="3s"
              repeatCount="indefinite"
              begin="0.5s"
            />
          </Circle>

          {/* Small feather details on head */}
          <G
            stroke="#3B7BD8"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            opacity="0.6"
          >
            <Path d="M42 24 Q40 18 38 24">
              <animate
                attributeName="stroke-dashoffset"
                values="0;20;0"
                dur="2s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="stroke-width"
                values="1.5;2.5;1.5"
                dur="2s"
                repeatCount="indefinite"
              />
            </Path>
            <Path d="M58 24 Q60 18 62 24">
              <animate
                attributeName="stroke-dashoffset"
                values="0;20;0"
                dur="2s"
                repeatCount="indefinite"
                begin="0.5s"
              />
            </Path>
          </G>

          {/* Legs - Animated */}
          <G>
            {/* Left leg */}
            <AnimatedG
              style={{
                transform: [{ translateX: -10 }, { rotate: legRotation }],
                transformOrigin: "45 80",
              }}
            >
              <Path
                d="M45 80 Q40 95 38 95"
                stroke="url(#legGradient)"
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <animate
                  attributeName="d"
                  values="M45 80 Q40 95 38 95; M45 80 Q42 92 38 92; M45 80 Q40 95 38 95"
                  dur="1.5s"
                  repeatCount="indefinite"
                />
              </Path>
              <Path
                d="M42 95 L40 102"
                stroke="url(#legGradient)"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              >
                <animate
                  attributeName="d"
                  values="M42 95 L40 102; M42 95 L40 98; M42 95 L40 102"
                  dur="1.5s"
                  repeatCount="indefinite"
                />
              </Path>
              {/* Toes */}
              <G
                stroke="#D63031"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
              >
                <Line x1="38" y1="95" x2="35" y2="98">
                  <animate
                    attributeName="y2"
                    values="98;102;98"
                    dur="1.5s"
                    repeatCount="indefinite"
                  />
                </Line>
                <Line x1="38" y1="95" x2="41" y2="99">
                  <animate
                    attributeName="y2"
                    values="99;95;99"
                    dur="1.5s"
                    repeatCount="indefinite"
                    begin="0.2s"
                  />
                </Line>
                <Line x1="38" y1="95" x2="35" y2="99">
                  <animate
                    attributeName="y2"
                    values="99;102;99"
                    dur="1.5s"
                    repeatCount="indefinite"
                    begin="0.4s"
                  />
                </Line>
              </G>
            </AnimatedG>

            {/* Right leg */}
            <AnimatedG
              style={{
                transform: [{ translateX: 10 }, { rotate: legRotation }],
                transformOrigin: "55 80",
              }}
            >
              <Path
                d="M58 80 Q60 95 62 95"
                stroke="url(#legGradient)"
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <animate
                  attributeName="d"
                  values="M58 80 Q60 95 62 95; M58 80 Q58 92 62 92; M58 80 Q60 95 62 95"
                  dur="1.5s"
                  repeatCount="indefinite"
                  begin="0.3s"
                />
              </Path>
              <Path
                d="M58 95 L60 102"
                stroke="url(#legGradient)"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              >
                <animate
                  attributeName="d"
                  values="M58 95 L60 102; M58 95 L60 98; M58 95 L60 102"
                  dur="1.5s"
                  repeatCount="indefinite"
                  begin="0.2s"
                />
              </Path>
              <G
                stroke="#D63031"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
              >
                <Line x1="62" y1="95" x2="65" y2="98">
                  <animate
                    attributeName="y2"
                    values="98;102;98"
                    dur="1.5s"
                    repeatCount="indefinite"
                    begin="0.1s"
                  />
                </Line>
                <Line x1="62" y1="95" x2="59" y2="99">
                  <animate
                    attributeName="y2"
                    values="99;95;99"
                    dur="1.5s"
                    repeatCount="indefinite"
                    begin="0.3s"
                  />
                </Line>
                <Line x1="62" y1="95" x2="65" y2="99">
                  <animate
                    attributeName="y2"
                    values="99;102;99"
                    dur="1.5s"
                    repeatCount="indefinite"
                    begin="0.5s"
                  />
                </Line>
              </G>
            </AnimatedG>
          </G>

          {/* Floating magical particles around dodo */}
          <G>
            {[...Array(8)].map((_, i) => (
              <AnimatedCircle
                key={i}
                cx={20 + (i % 4) * 20 + Math.sin(Date.now() / 2000 + i) * 15}
                cy={
                  20 +
                  Math.floor(i / 4) * 40 +
                  Math.cos(Date.now() / 1500 + i) * 15
                }
                r={2}
                fill={
                  ["#FFD700", "#FF6B6B", "#4ECDC4", "#A8E6CF", "#FFD93D"][i % 5]
                }
                opacity="0.9"
              >
                <animate
                  attributeName="opacity"
                  values="0.3;1;0.3"
                  dur={`${2 + Math.random()}s`}
                  repeatCount="indefinite"
                  begin={`${Math.random() * 2}s`}
                />
                <animate
                  attributeName="r"
                  values="1;3;1"
                  dur={`${2 + Math.random()}s`}
                  repeatCount="indefinite"
                />
              </AnimatedCircle>
            ))}
          </G>

          {/* Signature sparkle trail */}
          <G opacity="0.8">
            <Path
              d="M30 70 Q25 65 25 65 Q20 60 25 55 Q30 50 40 50 Q50 45 55 55 Q60 50 65 60 Q70 65 65 75"
              fill="none"
              stroke="#FFD700"
              strokeWidth="1.5"
              strokeDasharray="8,4"
              opacity="0.6"
              strokeLinecap="round"
            >
              <animate
                attributeName="stroke-dashoffset"
                values="0;100;0"
                dur="3s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0.3;0.8;0.3"
                dur="3s"
                repeatCount="indefinite"
              />
            </Path>
          </G>
        </AnimatedG>
      </Svg>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },
});

export default DodoLogo;
