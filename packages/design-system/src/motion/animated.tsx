// Animated primitives using Reanimated 3
// Core building blocks for all motion in the app

import React, { forwardRef } from 'react';
import { View, ViewStyle, StyleSheet, Text, TextStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  withSequence,
  interpolate,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { colors, spacing, borderRadius, animation } from '../tokens';

// ============================================================================
// FADE ANIMATIONS
// ============================================================================

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  easing?: Easing.EasingFunction;
  style?: ViewStyle;
  testID?: string;
}

export const FadeIn = forwardRef<Animated.View, FadeInProps>(
  ({ children, delay = 0, duration = animation.duration.normal, easing = Easing.out(Easing.cubic), style, testID }, ref) => {
    const opacity = useSharedValue(0);

    React.useEffect(() => {
      opacity.value = withDelay(delay, withTiming(1, { duration, easing }));
    }, [delay, duration, easing]);

    const animatedStyle = useAnimatedStyle(() => ({
      opacity: opacity.value,
    }));

    return (
      <Animated.View ref={ref} style={[styles.container, animatedStyle, style]} testID={testID}>
        {children}
      </Animated.View>
    );
  }
);

FadeIn.displayName = 'FadeIn';

// ============================================================================
// SLIDE ANIMATIONS
// ============================================================================

type SlideDirection = 'up' | 'down' | 'left' | 'right';

interface SlideInProps {
  children: React.ReactNode;
  direction?: SlideDirection;
  distance?: number;
  delay?: number;
  duration?: number;
  easing?: Easing.EasingFunction;
  style?: ViewStyle;
  testID?: string;
}

export const SlideIn = forwardRef<Animated.View, SlideInProps>(
  ({ children, direction = 'up', distance = 24, delay = 0, duration = animation.duration.normal, easing = Easing.out(Easing.cubic), style, testID }, ref) => {
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);

    const getInitialOffset = () => {
      switch (direction) {
        case 'up': return { x: 0, y: distance };
        case 'down': return { x: 0, y: -distance };
        case 'left': return { x: distance, y: 0 };
        case 'right': return { x: -distance, y: 0 };
      }
    };

    const { x: initialX, y: initialY } = getInitialOffset();
    translateX.value = initialX;
    translateY.value = initialY;

    React.useEffect(() => {
      translateX.value = withDelay(delay, withTiming(0, { duration, easing }));
      translateY.value = withDelay(delay, withTiming(0, { duration, easing }));
    }, [delay, duration, easing, direction]);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
      ],
    }));

    return (
      <Animated.View ref={ref} style={[styles.container, animatedStyle, style]} testID={testID}>
        {children}
      </Animated.View>
    );
  }
);

SlideIn.displayName = 'SlideIn';

// ============================================================================
// SCALE ANIMATIONS
// ============================================================================

interface ScaleInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  easing?: Easing.EasingFunction;
  initialScale?: number;
  style?: ViewStyle;
  testID?: string;
}

export const ScaleIn = forwardRef<Animated.View, ScaleInProps>(
  ({ children, delay = 0, duration = animation.duration.fast, easing = Easing.out(Easing.back(1.2)), initialScale = 0.9, style, testID }, ref) => {
    const scale = useSharedValue(initialScale);

    React.useEffect(() => {
      scale.value = withDelay(delay, withSpring(1, animation.spring.bouncy));
    }, [delay]);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
    }));

    return (
      <Animated.View ref={ref} style={[styles.container, animatedStyle, style]} testID={testID}>
        {children}
      </Animated.View>
    );
  }
);

ScaleIn.displayName = 'ScaleIn';

// ============================================================================
// COMBINED ENTRANCE ANIMATIONS
// ============================================================================

interface FadeSlideInProps {
  children: React.ReactNode;
  direction?: SlideDirection;
  distance?: number;
  delay?: number;
  duration?: number;
  style?: ViewStyle;
  testID?: string;
}

export const FadeSlideIn = forwardRef<Animated.View, FadeSlideInProps>(
  ({ children, direction = 'up', distance = 20, delay = 0, duration = animation.duration.normal, style, testID }, ref) => {
    const opacity = useSharedValue(0);
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);

    const getInitialOffset = () => {
      switch (direction) {
        case 'up': return { x: 0, y: distance };
        case 'down': return { x: 0, y: -distance };
        case 'left': return { x: distance, y: 0 };
        case 'right': return { x: -distance, y: 0 };
      }
    };

    const { x: initialX, y: initialY } = getInitialOffset();
    translateX.value = initialX;
    translateY.value = initialY;

    React.useEffect(() => {
      opacity.value = withDelay(delay, withTiming(1, { duration, easing: Easing.out(Easing.cubic) }));
      translateX.value = withDelay(delay, withTiming(0, { duration, easing: Easing.out(Easing.cubic) }));
      translateY.value = withDelay(delay, withTiming(0, { duration, easing: Easing.out(Easing.cubic) }));
    }, [delay, duration, direction]);

    const animatedStyle = useAnimatedStyle(() => ({
      opacity: opacity.value,
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
      ],
    }));

    return (
      <Animated.View ref={ref} style={[styles.container, animatedStyle, style]} testID={testID}>
        {children}
      </Animated.View>
    );
  }
);

FadeSlideIn.displayName = 'FadeSlideIn';

// ============================================================================
// STAGGERED LIST ANIMATION
// ============================================================================

interface StaggeredListProps {
  children: React.ReactNode[];
  direction?: SlideDirection;
  baseDelay?: number;
  staggerDelay?: number;
  itemDuration?: number;
  containerStyle?: ViewStyle;
  itemStyle?: ViewStyle;
}

export const StaggeredList = ({ 
  children, 
  direction = 'up', 
  baseDelay = 100, 
  staggerDelay = animation.stagger.normal,
  itemDuration = animation.duration.normal,
  containerStyle,
  itemStyle 
}: StaggeredListProps) => {
  return (
    <View style={[styles.staggerContainer, containerStyle]}>
      {children.map((child, index) => (
        <FadeSlideIn
          key={index}
          direction={direction}
          delay={baseDelay + index * staggerDelay}
          duration={itemDuration}
          style={itemStyle}
        >
          {child}
        </FadeSlideIn>
      ))}
    </View>
  );
};

// ============================================================================
// PRESS/INTERACTION ANIMATIONS
// ============================================================================

interface PressableScaleProps {
  children: React.ReactNode;
  onPress?: () => void;
  scaleOnPress?: number;
  scaleDuration?: number;
  style?: ViewStyle;
  testID?: string;
  accessibilityLabel?: string;
  disabled?: boolean;
}

export const PressableScale = forwardRef<Animated.View, PressableScaleProps>(
  ({ children, onPress, scaleOnPress = 0.96, scaleDuration = animation.micro.tap, style, testID, accessibilityLabel, disabled = false }, ref) => {
    const scale = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
    }));

    const handlePressIn = () => {
      if (disabled) return;
      scale.value = withTiming(scaleOnPress, { duration: scaleDuration, easing: Easing.out(Easing.cubic) });
    };

    const handlePressOut = () => {
      if (disabled) return;
      scale.value = withSpring(1, animation.spring.bouncy);
    };

    return (
      <Animated.View
        ref={ref}
        style={[styles.container, animatedStyle, style]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
        disabled={disabled}
      >
        {children}
      </Animated.View>
    );
  }
);

PressableScale.displayName = 'PressableScale';

// ============================================================================
// RIPPLE EFFECT
// ============================================================================

interface RippleProps {
  children: React.ReactNode;
  color?: string;
  style?: ViewStyle;
  testID?: string;
}

export const Ripple = forwardRef<Animated.View, RippleProps>(
  ({ children, color = 'rgba(255,255,255,0.2)', style, testID }, ref) => {
    const rippleScale = useSharedValue(0);
    const rippleOpacity = useSharedValue(0);

    const triggerRipple = () => {
      rippleScale.value = 0;
      rippleOpacity.value = 1;
      rippleScale.value = withTiming(1, { duration: animation.micro.ripple, easing: Easing.out(Easing.cubic) });
      rippleOpacity.value = withTiming(0, { duration: animation.micro.ripple, easing: Easing.out(Easing.cubic) });
    };

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: rippleScale.value }],
      opacity: rippleOpacity.value,
    }));

    return (
      <Animated.View
        ref={ref}
        style={[styles.rippleContainer, style]}
        onTouchStart={triggerRipple}
        testID={testID}
        pointerEvents="box-none"
      >
        <Animated.View style={[styles.ripple, { backgroundColor: color }, animatedStyle]} />
        {children}
      </Animated.View>
    );
  }
);

Ripple.displayName = 'Ripple';

// ============================================================================
// PROGRESS/LOADING ANIMATIONS
// ============================================================================

interface PulseProps {
  children: React.ReactNode;
  minOpacity?: number;
  maxOpacity?: number;
  duration?: number;
  style?: ViewStyle;
  testID?: string;
}

export const Pulse = forwardRef<Animated.View, PulseProps>(
  ({ children, minOpacity = 0.4, maxOpacity = 1, duration = 1000, style, testID }, ref) => {
    const opacity = useSharedValue(maxOpacity);

    React.useEffect(() => {
      opacity.value = withTiming(minOpacity, {
        duration,
        easing: Easing.inOut(Easing.cubic),
      }, () => {
        opacity.value = withTiming(maxOpacity, {
          duration,
          easing: Easing.inOut(Easing.cubic),
        });
      });
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
      opacity: opacity.value,
    }));

    return (
      <Animated.View ref={ref} style={[styles.container, animatedStyle, style]} testID={testID}>
        {children}
      </Animated.View>
    );
  }
);

Pulse.displayName = 'Pulse';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
  testID?: string;
}

export const Skeleton = forwardRef<Animated.View, SkeletonProps>(
  ({ width = '100%', height = 16, borderRadius = borderRadius.md, style, testID }, ref) => {
    const shimmerX = useSharedValue(-1);

    React.useEffect(() => {
      shimmerX.value = withTiming(2, {
        duration: 1500,
        easing: Easing.linear,
      }, () => {
        shimmerX.value = -1;
        shimmerX.value = withTiming(2, { duration: 1500, easing: Easing.linear });
      });
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateX: interpolate(shimmerX.value, [-1, 2], [-width, width]) }],
    }));

    const colors = {
      dark: '#333333',
      light: '#E0E0E0',
    };

    return (
      <Animated.View
        ref={ref}
        style={[
          styles.skeletonBase,
          { width, height, borderRadius },
          style,
        ]}
        testID={testID}
      >
        <Animated.View style={[styles.shimmer, { backgroundColor: colors.dark }, animatedStyle]} />
      </Animated.View>
    );
  }
);

Skeleton.displayName = 'Skeleton';

// ============================================================================
// MODAL/SHEET ANIMATIONS
// ============================================================================

interface ModalSheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  snapPoints?: number[];
  style?: ViewStyle;
  handleStyle?: ViewStyle;
  contentStyle?: ViewStyle;
  testID?: string;
}

export const ModalSheet = forwardRef<Animated.View, ModalSheetProps>(
  ({ isOpen, onClose, children, style, handleStyle, contentStyle, testID }, ref) => {
    const translateY = useSharedValue(isOpen ? 0 : 1);
    const backdropOpacity = useSharedValue(isOpen ? 1 : 0);

    React.useEffect(() => {
      if (isOpen) {
        backdropOpacity.value = withTiming(1, { duration: animation.duration.fast });
        translateY.value = withSpring(0, animation.spring.smooth);
      } else {
        backdropOpacity.value = withTiming(0, { duration: animation.duration.fast });
        translateY.value = withSpring(1, animation.spring.stiff, () => {
          runOnJS(onClose)();
        });
      }
    }, [isOpen]);

    const backdropStyle = useAnimatedStyle(() => ({
      opacity: backdropOpacity.value,
    }));

    const sheetStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: interpolate(translateY.value, [0, 1], [0, 400]) }],
    }));

    return (
      <Animated.View style={styles.modalContainer} testID={testID} pointerEvents="box-none">
        <Animated.View style={[styles.backdrop, backdropStyle]} onTouchStart={onClose} />
        <Animated.View ref={ref} style={[styles.sheet, sheetStyle, style]} pointerEvents="box-only">
          <Animated.View style={[styles.handle, handleStyle]} />
          <Animated.View style={[styles.content, contentStyle]}>{children}</Animated.View>
        </Animated.View>
      </Animated.View>
    );
  }
);

ModalSheet.displayName = 'ModalSheet';

// ============================================================================
// TOAST/NOTIFICATION ANIMATIONS
// ============================================================================

interface ToastProps {
  isVisible: boolean;
  message: string;
  type?: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
  onDismiss?: () => void;
  style?: ViewStyle;
  testID?: string;
}

export const Toast = forwardRef<Animated.View, ToastProps>(
  ({ isVisible, message, type = 'info', duration = 3000, onDismiss, style, testID }, ref) => {
    const translateY = useSharedValue(1);
    const opacity = useSharedValue(0);

    React.useEffect(() => {
      if (isVisible) {
        opacity.value = withTiming(1, { duration: animation.duration.fast });
        translateY.value = withSpring(0, animation.spring.smooth);
        
        const timer = setTimeout(() => {
          opacity.value = withTiming(0, { duration: animation.duration.fast });
          translateY.value = withSpring(1, animation.spring.stiff, () => {
            runOnJS(onDismiss?.())();
          });
        }, duration);
        return () => clearTimeout(timer);
      } else {
        opacity.value = withTiming(0, { duration: animation.duration.fast });
        translateY.value = withSpring(1, animation.spring.stiff);
      }
    }, [isVisible]);

    const typeColors = {
      success: '#4CAF50',
      error: '#F44336',
      info: '#00BCD4',
      warning: '#FF9800',
    };

    const animatedStyle = useAnimatedStyle(() => ({
      opacity: opacity.value,
      transform: [{ translateY: translateY.value }],
    }));

    return (
      <Animated.View ref={ref} style={[styles.toast, { backgroundColor: typeColors[type] }, animatedStyle, style]} testID={testID}>
        <Text style={styles.toastText}>{message}</Text>
      </Animated.View>
    );
  }
);

Toast.displayName = 'Toast';

// ============================================================================
// MATCH CELEBRATION ANIMATION
// ============================================================================

interface MatchCelebrationProps {
  isVisible: boolean;
  onComplete: () => void;
  userName?: string;
  style?: ViewStyle;
  testID?: string;
}

export const MatchCelebration = forwardRef<Animated.View, MatchCelebrationProps>(
  ({ isVisible, onComplete, userName, style, testID }, ref) => {
    const scale = useSharedValue(0);
    const opacity = useSharedValue(0);
    const rotation = useSharedValue(0);
    const confettiY = useSharedValue(0);
    const confettiOpacity = useSharedValue(1);

    React.useEffect(() => {
      if (isVisible) {
        // Sequence: scale up -> confetti -> hold -> scale down
        opacity.value = withTiming(1, { duration: 200 });
        scale.value = withSpring(1, animation.spring.bouncy);
        
        // Confetti burst
        setTimeout(() => {
          confettiY.value = withTiming(-200, { duration: 1000, easing: Easing.out(Easing.cubic) });
          confettiOpacity.value = withTiming(0, { duration: 800, delay: 500 });
        }, 300);

        // Hold then dismiss
        setTimeout(() => {
          opacity.value = withTiming(0, { duration: 300 });
          scale.value = withSpring(0, animation.spring.stiff, () => {
            runOnJS(onComplete)();
          });
        }, 2500);
      }
    }, [isVisible]);

    const animatedStyle = useAnimatedStyle(() => ({
      opacity: opacity.value,
      transform: [{ scale: scale.value }],
    }));

    const confettiStyle = useAnimatedStyle(() => ({
      opacity: confettiOpacity.value,
      transform: [{ translateY: confettiY.value }],
    }));

    if (!isVisible) return null;

    return (
      <Animated.View ref={ref} style={[styles.celebrationContainer, style]} testID={testID} pointerEvents="none">
        <Animated.View style={[styles.celebrationContent, animatedStyle]}>
          <Text style={styles.celebrationTitle}>It's a Match! 🎉</Text>
          {userName && <Text style={styles.celebrationSubtitle}>You and {userName} liked each other</Text>}
        </Animated.View>
        
        {/* Confetti particles */}
        <Animated.View style={[styles.confettiContainer, confettiStyle]} pointerEvents="none">
          {[...Array(20)].map((_, i) => (
            <Animated.View
              key={i}
              style={[
                styles.confettiPiece,
                {
                  left: `${Math.random() * 100}%`,
                  backgroundColor: ['#BB86FC', '#00BCD4', '#FF9800', '#4CAF50', '#F44336'][i % 5],
                  transform: [{ rotate: `${Math.random() * 360}deg` }],
                },
              ]}
            />
          ))}
        </Animated.View>
      </Animated.View>
    );
  }
);

MatchCelebration.displayName = 'MatchCelebration';

// ============================================================================
// TAB BAR ANIMATIONS
// ============================================================================

interface AnimatedTabBarProps {
  activeIndex: number;
  tabs: { label: string; icon: React.ReactNode; testID?: string }[];
  onPress: (index: number) => void;
  style?: ViewStyle;
  testID?: string;
}

export const AnimatedTabBar = forwardRef<Animated.View, AnimatedTabBarProps>(
  ({ activeIndex, tabs, onPress, style, testID }, ref) => {
    const indicatorX = useSharedValue(0);
    const tabWidth = useSharedValue(0);

    const moveIndicator = (index: number) => {
      const width = tabWidth.value || 80; // fallback
      indicatorX.value = withSpring(index * width, animation.spring.smooth);
    };

    React.useEffect(() => {
      moveIndicator(activeIndex);
    }, [activeIndex]);

    return (
      <Animated.View ref={ref} style={[styles.tabBar, style]} testID={testID}>
        <Animated.View
          style={[
            styles.indicator,
            {
              transform: [{ translateX: indicatorX.value }],
            },
          ]}
        />
        {tabs.map((tab, index) => (
          <PressableScale
            key={index}
            onPress={() => onPress(index)}
            testID={tab.testID}
            style={styles.tabItem}
          >
            <View style={styles.tabIconContainer}>{tab.icon}</View>
            <Animated.Text
              style={[
                styles.tabLabel,
                {
                  opacity: interpolate(indicatorX.value, [0, 80], [index === 0 ? 1 : 0.5, index === 0 ? 0.5 : 1]),
                  color: interpolate(indicatorX.value, [0, 80], [index === 0 ? '#BB86FC' : '#888888', index === 0 ? '#888888' : '#BB86FC']),
                },
              ]}
            >
              {tab.label}
            </Animated.Text>
          </PressableScale>
        ))}
      </Animated.View>
    );
  }
);

AnimatedTabBar.displayName = 'AnimatedTabBar';

// ============================================================================
// CARD HOVER/INTERACTION
// ============================================================================

interface InteractiveCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  elevation?: number;
  pressScale?: number;
  style?: ViewStyle;
  testID?: string;
}

export const InteractiveCard = forwardRef<Animated.View, InteractiveCardProps>(
  ({ children, onPress, elevation = 4, pressScale = 0.98, style, testID }, ref) => {
    const scale = useSharedValue(1);
    const elevationValue = useSharedValue(elevation);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
      elevation: elevationValue.value,
      shadowOpacity: interpolate(scale.value, [0.98, 1], [0.4, 0.3]),
    }));

    const handlePressIn = () => {
      scale.value = withTiming(pressScale, { duration: animation.micro.press });
      elevationValue.value = withTiming(elevation + 4, { duration: animation.micro.press });
    };

    const handlePressOut = () => {
      scale.value = withSpring(1, animation.spring.bouncy);
      elevationValue.value = withSpring(elevation, animation.spring.bouncy);
    };

    return (
      <Animated.View
        ref={ref}
        style={[styles.interactiveCard, animatedStyle, style]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        testID={testID}
      >
        {children}
      </Animated.View>
    );
  }
);

InteractiveCard.displayName = 'InteractiveCard';

// ============================================================================
// TYPING INDICATOR
// ============================================================================

interface TypingIndicatorProps {
  isVisible: boolean;
  style?: ViewStyle;
  testID?: string;
}

export const TypingIndicator = forwardRef<Animated.View, TypingIndicatorProps>(
  ({ isVisible, style, testID }, ref) => {
    const dotScales = [
      useSharedValue(1),
      useSharedValue(1),
      useSharedValue(1),
    ];

    React.useEffect(() => {
      if (!isVisible) return;

      const animateDots = () => {
        dotScales.forEach((scale, i) => {
          scale.value = withSequence(
            withTiming(0.5, { duration: 300, easing: Easing.inOut(Easing.cubic) }),
            withTiming(1, { duration: 300, easing: Easing.inOut(Easing.cubic) })
          );
        });
      };

      const interval = setInterval(animateDots, 1000);
      animateDots();
      return () => clearInterval(interval);
    }, [isVisible]);

    const animatedStyles = dotScales.map(scale =>
      useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
      }))
    );

    if (!isVisible) return null;

    return (
      <Animated.View ref={ref} style={[styles.typingContainer, style]} testID={testID}>
        {animatedStyles.map((animatedStyle, i) => (
          <Animated.View key={i} style={[styles.typingDot, animatedStyle]} />
        ))}
      </Animated.View>
    );
  }
);

TypingIndicator.displayName = 'TypingIndicator';

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  staggerContainer: {
    flex: 1,
  },
  rippleContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    borderRadius: borderRadius.md,
  },
  ripple: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 0,
    height: 0,
    borderRadius: 9999,
  },
  skeletonBase: {
    backgroundColor: '#242424',
    overflow: 'hidden',
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    backgroundColor: '#1A1A1A',
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    paddingBottom: spacing.xl,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#333333',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  content: {
    paddingHorizontal: spacing.lg,
  },
  toast: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginHorizontal: spacing.lg,
    marginBottom: 100,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  celebrationContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  celebrationContent: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  celebrationTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#BB86FC',
    marginBottom: spacing.sm,
    fontFamily: 'Geist_700Bold',
  },
  celebrationSubtitle: {
    fontSize: 16,
    color: '#B0B0B0',
    textAlign: 'center',
  },
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  confettiPiece: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 2,
    top: '50%',
  },
  tabBar: {
    flexDirection: 'row',
    height: 60,
    backgroundColor: '#1A1A1A',
    borderTopWidth: 1,
    borderTopColor: '#333333',
    position: 'relative',
  },
  indicator: {
    position: 'absolute',
    bottom: 0,
    height: 3,
    backgroundColor: '#BB86FC',
    borderRadius: 2,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: spacing.sm,
  },
  tabIconContainer: {
    width: 24,
    height: 24,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    fontFamily: 'Inter_500Medium',
  },
  interactiveCard: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  typingContainer: {
    flexDirection: 'row',
    gap: 4,
    paddingVertical: spacing.sm,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#BB86FC',
  },
});