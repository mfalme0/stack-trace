import '@testing-library/jest-native';
import 'react-native-gesture-handler/jestSetup';

jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  router: {
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  },
  useLocalSearchParams: () => ({}),
  Link: ({ children, ...props }) => children,
}));

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

jest.mock('@tanstack/react-query', () => ({
  ...jest.requireActual('@tanstack/react-query'),
  useQuery: jest.fn(),
  useMutation: jest.fn(),
  useQueryClient: jest.fn(),
  QueryClient: jest.fn(),
  QueryClientProvider: ({ children }) => children,
}));

jest.mock('zustand', () => ({
  create: jest.fn(() => () => ({})),
}));

jest.mock('react-hook-form', () => ({
  useForm: jest.fn(() => ({
    control: {},
    handleSubmit: jest.fn(),
    watch: jest.fn(),
    formState: { errors: {}, isSubmitting: false },
  })),
}));

jest.mock('@stack-trace/api-client', () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    setAuthTokens: jest.fn(),
    clearAuthTokens: jest.fn(),
  },
  createIdempotencyKey: jest.fn(() => 'test-idem-key'),
}));

jest.mock('@stack-trace/design-system', () => ({
  Button: ({ children, ...props }) => <TouchableOpacity {...props}>{children}</TouchableOpacity>,
  Input: ({ ...props }) => <TextInput {...props} />,
  Card: ({ children, ...props }) => <View {...props}>{children}</View>,
  Avatar: ({ ...props }) => <View {...props} />,
  Modal: ({ children, ...props }) => <View {...props}>{children}</View>,
  AlertModal: ({ children, ...props }) => <View {...props}>{children}</View>,
}));

import { TouchableOpacity, TextInput, View } from 'react-native';