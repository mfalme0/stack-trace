import { forwardRef, ReactNode, useEffect, useRef } from 'react';
import { Modal as RNModal, View, Text, StyleSheet, Animated, Easing, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { X } from 'lucide-react-native';
import { Button } from './Button';

export interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  closeOnOverlayPress?: boolean;
  showCloseButton?: boolean;
  scrollable?: boolean;
  testID?: string;
}

export const Modal = forwardRef<HTMLDivElement, ModalProps>(
  (
    {
      visible,
      onClose,
      title,
      subtitle,
      children,
      size = 'md',
      closeOnOverlayPress = true,
      showCloseButton = true,
      scrollable = false,
      testID,
      ...props
    },
    ref
  ) => {
    const { colors, spacing, shadows } = useTheme();
    const [animation, setAnimation] = React.useState(new Animated.Value(0));
    const overlayAnimation = useRef(new Animated.Value(0)).current;
    const contentAnimation = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      if (visible) {
        Animated.parallel([
          Animated.timing(overlayAnimation, {
            toValue: 1,
            duration: 200,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(contentAnimation, {
            toValue: 1,
            duration: 300,
            easing: Easing.out(Easing.back(1.1)),
            useNativeDriver: true,
          }),
        ]).start();
      } else {
        Animated.parallel([
          Animated.timing(overlayAnimation, {
            toValue: 0,
            duration: 150,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(contentAnimation, {
            toValue: 0,
            duration: 200,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
        ]).start(() => {
          if (!visible) {
            setAnimation(new Animated.Value(0));
          }
        });
      }
    }, [visible]);

    const sizeStyles = {
      sm: { maxWidth: 280, width: '90%' },
      md: { maxWidth: 360, width: '90%' },
      lg: { maxWidth: 420, width: '95%' },
      xl: { maxWidth: 500, width: '95%' },
      full: { maxWidth: '100%', width: '100%', maxHeight: '95%', height: '95%' },
    };

    const containerWidth = sizeStyles[size].width;
    const containerMaxWidth = sizeStyles[size].maxWidth;

    if (!visible && animation._value === 0) {
      return null;
    }

    const handleOverlayPress = () => {
      if (closeOnOverlayPress) {
        Keyboard.dismiss();
        onClose();
      }
    };

    return (
      <RNModal
        ref={ref as any}
        visible={visible}
        transparent
        animationType="none"
        onRequestClose={onClose}
        testID={testID}
        {...props}
      >
        <TouchableWithoutFeedback onPress={handleOverlayPress} accessibilityElementsHidden={!visible} importantForAccessibility={visible ? 'yes' : 'no-hide-descendants'}>
          <Animated.View
            style={[
              styles.overlay,
              {
                backgroundColor: colors.surface.overlay,
                opacity: overlayAnimation,
              },
            ]}
          >
            <Keyboard>
              <Animated.View
                style={[
                  styles.container,
                  {
                    width: containerWidth,
                    maxWidth: containerMaxWidth,
                    transform: [{ scale: contentAnimation }],
                    opacity: contentAnimation,
                  },
                ]}
              >
                {(title || showCloseButton) && (
                  <View style={styles.header}>
                    <View style={styles.headerContent}>
                      {title && (
                        <Text style={styles.title}>{title}</Text>
                      )}
                      {subtitle && (
                        <Text style={styles.subtitle}>{subtitle}</Text>
                      )}
                    </View>
                    {showCloseButton && (
                      <TouchableWithoutFeedback onPress={onClose} accessibilityLabel="Close modal">
                        <View style={styles.closeButton} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                          <X size={24} color={colors.text.secondary} strokeWidth={2} />
                        </View>
                      </TouchableWithoutFeedback>
                    )}
                  </View>
                )}
                <View style={styles.content}>
                  {scrollable ? (
                    <View style={styles.scrollContent}>{children}</View>
                  ) : (
                    children
                  )}
                </View>
              </Animated.View>
            </Keyboard>
          </Animated.View>
        </TouchableWithoutFeedback>
      </RNModal>
    );
  }
);

Modal.displayName = 'Modal';

export interface AlertModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  variant?: 'default' | 'danger';
  testID?: string;
}

export function AlertModal({
  visible,
  onClose,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  variant = 'default',
  testID,
}: AlertModalProps) {
  const { colors } = useTheme();

  return (
    <Modal visible={visible} onClose={onClose} size="md" testID={testID}>
      <View style={styles.alertContent}>
        <Text style={styles.alertTitle}>{title}</Text>
        <Text style={styles.alertMessage}>{message}</Text>
        <View style={styles.alertActions}>
          <Button variant="ghost" onPress={onClose} testID={`${testID}-cancel`}>
            {cancelText}
          </Button>
          <Button variant={variant === 'danger' ? 'danger' : 'primary'} onPress={onConfirm} testID={`${testID}-confirm`}>
            {confirmText}
          </Button>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: '#1A1A1A',
    borderRadius: 20,
    overflow: 'hidden',
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderColor: '#2A2A2A',
  },
  headerContent: {
    flex: 1,
    paddingRight: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F5F5F5',
    lineHeight: 26,
  },
  subtitle: {
    fontSize: 14,
    color: '#B0B0B0',
    lineHeight: 22,
    marginTop: 4,
  },
  closeButton: {
    padding: 4,
  },
  content: {
    padding: 20,
    maxHeight: '70%',
  },
  scrollContent: {
    maxHeight: '70%',
  },
  alertContent: {
    gap: 16,
  },
  alertTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#F5F5F5',
    textAlign: 'center',
  },
  alertMessage: {
    fontSize: 16,
    color: '#B0B0B0',
    textAlign: 'center',
    lineHeight: 24,
  },
  alertActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 8,
  },
});