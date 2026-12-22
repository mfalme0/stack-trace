import { View, StyleSheet, Platform, Keyboard, TextInput } from 'react-native';
import { forwardRef, useImperativeHandle } from 'react';
import { Input } from '@/components';
import { Button } from '@stack-trace/design-system';
import { useTheme } from '@/hooks/useTheme';

interface MessageComposerProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  disabled?: boolean;
  loading?: boolean;
  placeholder?: string;
  maxLength?: number;
  autoFocus?: boolean;
}

interface MessageComposerRef {
  focus: () => void;
  clear: () => void;
}

export const MessageComposer = forwardRef<MessageComposerRef, MessageComposerProps>(
  (
    {
      value,
      onChangeText,
      onSend,
      disabled = false,
      loading = false,
      placeholder = 'Message',
      maxLength = 10000,
      autoFocus = false,
    },
    ref
  ) => {
    const { colors, spacing, typography } = useTheme();

    const handleKeyPress = ({ nativeEvent }: any) => {
      if (nativeEvent.key === 'Enter' && !nativeEvent.shiftKey) {
        nativeEvent.preventDefault?.();
        if (value.trim() && !disabled && !loading) {
          onSend();
        }
      }
    };

    const handleTextChange = (text: string) => {
      if (text.length <= maxLength) {
        onChangeText(text);
      }
    };

    useImperativeHandle(ref, () => ({
      focus: () => {
        // Focus is handled by autoFocus prop
      },
      clear: () => onChangeText(''),
    }));

    const canSend = value.trim().length > 0 && !disabled && !loading;

    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <View style={styles.separator} />
        <View
          style={[
            styles.inputWrapper,
            { backgroundColor: colors.surface.primary },
          ]}
        >
          <Input
            placeholder={placeholder}
            value={value}
            onChangeText={handleTextChange}
            onKeyPress={handleKeyPress}
            multiline
            numberOfLines={5}
            style={[
              styles.messageInput,
              {
                backgroundColor: colors.background.primary,
                color: colors.text.primary,
                fontSize: typography['body-md'].size,
                lineHeight: typography['body-md'].lineHeight,
              },
            ]}
            autoFocus={autoFocus}
            disabled={disabled}
            placeholderTextColor={colors.text.tertiary}
            maxLength={maxLength}
            inputMode="text"
            autoCapitalize="sentences"
            autoCorrect={true}
            spellCheck={true}
            textContentType="none"
          />
          <Button
            title="Send"
            onPress={onSend}
            loading={loading}
            variant="primary"
            size="sm"
            disabled={!canSend}
            style={styles.sendButton}
            accessibilityLabel={loading ? 'Sending message' : 'Send message'}
          />
        </View>
      </View>
    );
  }
);

MessageComposer.displayName = 'MessageComposer';

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
  },
  separator: {
    height: 1,
    backgroundColor: '#333333',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    backgroundColor: '#1A1A1A',
    borderRadius: 24,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  messageInput: {
    flex: 1,
    minHeight: 44,
    maxHeight: 140,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sendButton: {
    marginBottom: 4,
    marginLeft: 4,
    minWidth: 72,
  },
});

export default MessageComposer;