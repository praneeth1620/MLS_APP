/**
 * ScalePress - Animated component that scales on press
 */

import React, { ReactNode } from 'react';
import { Animated, Pressable, PressableProps, ViewStyle } from 'react-native';

interface ScalePressProps extends PressableProps {
  children: ReactNode;
  scale?: number;
  style?: ViewStyle;
}

export const ScalePress: React.FC<ScalePressProps> = ({
  children,
  scale = 0.95,
  style,
  onPressIn,
  onPressOut,
  ...props
}) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = (event: any) => {
    Animated.spring(scaleAnim, {
      toValue: scale,
      useNativeDriver: true,
    }).start();
    onPressIn?.(event);
  };

  const handlePressOut = (event: any) => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
    onPressOut?.(event);
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut} style={style} {...props}>
        {children}
      </Pressable>
    </Animated.View>
  );
};

