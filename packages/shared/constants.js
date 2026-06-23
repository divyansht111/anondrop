// Message moods
export const MESSAGE_MOODS = {
  DEFAULT: 'default',
  CURIOUS: 'curious',
  FUNNY: 'funny',
  SERIOUS: 'serious',
};

export const MOOD_EMOJIS = {
  default: '💬',
  curious: '🤔',
  funny: '😂',
  serious: '😐',
};

// User roles
export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin',
};

// Notification types
export const NOTIFICATION_TYPES = {
  NEW_MESSAGE: 'new_message',
  SYSTEM: 'system',
};

// Digest preferences
export const DIGEST_OPTIONS = {
  OFF: 'off',
  DAILY: 'daily',
  WEEKLY: 'weekly',
};

// Limits
export const LIMITS = {
  MESSAGE_MAX_LENGTH: 500,
  BIO_MAX_LENGTH: 160,
  DISPLAY_NAME_MAX_LENGTH: 50,
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 30,
  PASSWORD_MIN_LENGTH: 8,
  MAX_PINNED_MESSAGES: 3,
  MESSAGES_PER_PAGE: 20,
};

// Regex patterns
export const PATTERNS = {
  USERNAME: /^[a-zA-Z0-9_]+$/,
};
