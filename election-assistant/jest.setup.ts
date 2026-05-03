import '@testing-library/jest-dom';
import 'whatwg-fetch';
import React from 'react';

// Mock Firebase
jest.mock('firebase/app', () => ({
  initializeApp: jest.fn(),
  getApps: jest.fn(() => []),
  getApp: jest.fn(),
}));

jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(() => ({
    currentUser: { uid: 'test-uid', displayName: 'Test User', email: 'test@example.com' },
    onAuthStateChanged: jest.fn(),
  })),
  signOut: jest.fn(() => Promise.resolve()),
  updateProfile: jest.fn(() => Promise.resolve()),
  updatePassword: jest.fn(() => Promise.resolve()),
  EmailAuthProvider: {
    credential: jest.fn(),
  },
  reauthenticateWithCredential: jest.fn(() => Promise.resolve()),
}));

jest.mock('firebase/firestore', () => ({
  getFirestore: jest.fn(),
  collection: jest.fn(),
  query: jest.fn(),
  orderBy: jest.fn(),
  limit: jest.fn(),
  onSnapshot: jest.fn(() => jest.fn()),
  Timestamp: {
    now: jest.fn(),
    fromDate: jest.fn(),
  },
}));

jest.mock('firebase/messaging', () => ({
  getMessaging: jest.fn(),
  getToken: jest.fn(),
  onMessage: jest.fn(),
}));

jest.mock('firebase/app-check', () => ({
  initializeAppCheck: jest.fn(),
  ReCaptchaV3Provider: jest.fn(),
}));

// Mock local firebase lib
jest.mock('@/app/lib/firebase', () => ({
  auth: {
    currentUser: { uid: 'test-uid', displayName: 'Test User', email: 'test@example.com' },
    signOut: jest.fn(() => Promise.resolve()),
  },
  db: {},
  messaging: {},
}));

// Mock Framer Motion
jest.mock('framer-motion', () => {
  const React = require('react');
  const stripMotionProps = (props: any) => {
    const {
      whileHover,
      whileTap,
      initial,
      animate,
      exit,
      transition,
      layoutId,
      ...rest
    } = props;
    return rest;
  };

  return {
    motion: {
      div: ({ children, ...props }: any) => React.createElement('div', stripMotionProps(props), children),
      button: ({ children, ...props }: any) => React.createElement('button', stripMotionProps(props), children),
      header: ({ children, ...props }: any) => React.createElement('header', stripMotionProps(props), children),
      span: ({ children, ...props }: any) => React.createElement('span', stripMotionProps(props), children),
      p: ({ children, ...props }: any) => React.createElement('p', stripMotionProps(props), children),
      nav: ({ children, ...props }: any) => React.createElement('nav', stripMotionProps(props), children),
      a: ({ children, ...props }: any) => React.createElement('a', stripMotionProps(props), children),
    },
    AnimatePresence: ({ children }: any) => React.createElement(React.Fragment, {}, children),
  };
});

// Mock ResizeObserver
(global as any).ResizeObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
}));

// Mock IntersectionObserver
(global as any).IntersectionObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
}));
