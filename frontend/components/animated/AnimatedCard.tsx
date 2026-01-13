/**
 * AnimatedCard - Card component with fade and scale animations
 */

import React, { ReactNode } from 'react';
import { Animated, ViewStyle } from 'react-native';
import { Card, CardProps } from '../ui/Card';

interface AnimatedCardProps extends Omit<CardProps, 'style'> {
  children: ReactNode;
  delay?: number;
  style?: ViewStyle;
}

export const AnimatedCard: React.FC<AnimatedCardProps> = ({
  children,
  delay = 0,
  style,
  ...cardProps
}) => {
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.9)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        delay,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim, delay]);

  return (
    <Animated.View
      style={[
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        },
        style,
      ]}
    >
      <Card {...cardProps}>{children}</Card>
    </Animated.View>
  );
};

