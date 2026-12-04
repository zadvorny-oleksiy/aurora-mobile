/** All texts of the app in English. `uk.ts` has the same shape (checked by TypeScript). */
export const en = {
  common: {
    loading: 'Loading…',
    tryAgain: 'Try again',
    couldNotLoad: 'Could not load',
    nextDay: 'Next day',
    done: 'Done',
    demoNotice:
      'Portfolio demo. Aurora Studio is a fictional salon, and no real appointments are made.',
    duration: (h: number, m: number) =>
      h === 0 ? `${m} min` : m === 0 ? `${h} h` : `${h} h ${m} min`,
  },
  errors: {
    network: 'No connection. Check your internet and try again.',
    generic: 'Something went wrong. Please try again.',
    updateApp: 'The server sent an unexpected answer. Please update the app.',
  },
  offline: {
    banner: 'You are offline. Showing saved information.',
    title: 'You are offline',
    message: 'Connect to the internet to load this. It will load by itself.',
  },
  tabs: { home: 'Home', bookings: 'My bookings', profile: 'Profile' },
  home: {
    title: 'Aurora Studio',
    intro:
      'Hair, nails and skin care in the heart of the city. Choose a service to see free times.',
    services: 'Services',
    loading: 'Loading services',
    emptyTitle: 'No services right now',
    emptyMessage: 'The salon is not taking online bookings at the moment.',
    serviceHint: 'Choose a specialist for this service',
  },
  staff: {
    title: 'Choose a specialist',
    hint: (duration: string) => `${duration}. Choose who you would like to see.`,
    any: 'Any specialist',
    anySubtitle: 'The first free time with anyone',
    loading: 'Loading specialists',
    emptyTitle: 'Nobody offers this service right now',
    back: 'Back to services',
  },
  time: {
    title: 'Choose a time',
    chooseDate: 'Choose a date',
    salonZone: (zone: string) => `Times are in the salon's time zone (${zone}).`,
    loading: 'Loading free times',
    emptyTitle: 'No free times on this day',
    tryAnotherDay: 'Try another day.',
    timeHint: 'Continue with this time',
  },
  details: {
    title: 'Your details',
    fullName: 'Full name',
    email: 'Email',
    phone: 'Phone',
    noteSignedIn:
      'The booking will appear in My bookings. The confirmation is also sent to this email.',
    noteGuest:
      'The confirmation and a link to change or cancel the booking are sent to this email. Sign in to also see your bookings in the app.',
    confirm: 'Confirm booking',
    slotTakenTitle: 'This time was just taken',
    chooseAnother: 'Choose another time',
  },
  summary: {
    service: 'Service',
    specialist: 'Specialist',
    date: 'Date',
    time: 'Time',
    price: 'Price',
  },
  confirmed: {
    title: 'Booked',
    heading: "You're booked",
    text: "We've emailed the details and a link to change or cancel the booking.",
  },
  bookings: {
    title: 'My bookings',
    signInTitle: 'Sign in to see your bookings',
    signInMessage: 'Move or cancel them here and get reminders before each visit.',
    signIn: 'Sign in',
    loading: 'Loading your bookings',
    signInAgain: 'Please sign in again',
    emptyTitle: 'No bookings yet',
    emptyMessage: 'Bookings you make while signed in appear here.',
    bookNow: 'Book an appointment',
    refreshFailed: 'Could not refresh. Showing saved bookings.',
    upcoming: 'Upcoming',
    past: 'Past and cancelled',
    noUpcoming: 'No upcoming bookings.',
    row: (date: string, time: string, staff: string) => `${date}, ${time} · ${staff}`,
    status: {
      confirmed: 'Confirmed',
      completed: 'Completed',
      cancelled: 'Cancelled',
      no_show: 'Missed',
    },
  },
  booking: {
    title: 'Booking',
    when: (date: string, time: string) => `${date} at ${time}`,
    changeTime: 'Change time',
    cancel: 'Cancel booking',
    cancelTitle: 'Cancel this booking?',
    cancelMessage: (service: string, when: string) => `${service}, ${when}.`,
    keep: 'Keep it',
    movedLimit: (n: number) =>
      `This booking has been moved ${n} times, the most allowed online. To change it again, please contact the salon.`,
  },
  reschedule: {
    title: 'Choose a new time',
    current: (service: string, staff: string, when: string) =>
      `${service} with ${staff}. Now: ${when}.`,
    confirmTitle: 'Move your booking?',
    confirmMessage: (when: string) => `New time: ${when}.`,
    notNow: 'Not now',
    move: 'Move',
  },
  profile: {
    title: 'Profile',
    intro:
      'Sign in to see your bookings, move or cancel them, and get reminders. The same account works on the website.',
    email: 'Email',
    password: 'Password',
    signIn: 'Sign in',
    createAccount: 'Create an account',
    enterEmailPassword: 'Enter your email and password.',
    signOut: 'Sign out',
    openWebsite: 'Open the website',
    language: 'Language',
    languageHint: 'The app follows your phone language (English or Ukrainian).',
    changeLanguage: 'Change in Settings',
  },
  signUp: {
    title: 'Create account',
    fullName: 'Full name',
    email: 'Email',
    password: 'Password',
    passwordHint: 'At least 8 characters.',
    submit: 'Create account',
    enterNameEmail: 'Enter your name and email.',
    passwordShort: 'The password needs at least 8 characters.',
    checkInboxTitle: 'Check your inbox',
    checkInboxMessage: (email: string) =>
      `We sent a confirmation link to ${email}. Open it, then sign in here.`,
    backToSignIn: 'Back to sign in',
  },
  auth: {
    invalidCredentials: 'Wrong email or password.',
    emailNotConfirmed: 'Please confirm your email first: open the link we sent you.',
    weakPassword: 'Choose a stronger password (at least 8 characters).',
    exists: 'An account with this email already exists. Sign in instead.',
    rateLimited: 'Too many attempts. Please try again later.',
  },
  reminders: {
    title: 'Reminders',
    granted:
      'Reminders are on for this phone: the day before each visit, and if the salon cancels.',
    undetermined: 'Get a reminder the day before each visit, and a message if the salon cancels.',
    denied: 'Notifications are turned off for this app in your phone settings.',
    unsupported: 'Notifications need a real phone; simulators cannot receive them.',
    turnOn: 'Turn on reminders',
    settings: 'Notification settings',
    failed: 'Could not turn on reminders. Please try again.',
  },
};

type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => string
    ? (...args: A) => string
    : { [K in keyof T]: Widen<T[K]> };

export type Dictionary = Widen<typeof en>;
