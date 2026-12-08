/**
 * Single source of truth for menu labels.
 *
 * Desktop sidebar, mobile web drawer and the Expo drawer all import these
 * constants, so a label can never drift between platforms (the /books item
 * used to read "Book" on desktop and "Online Bookstore" on mobile).
 */
export const MENU_LABELS = {
  dashboard: "Dashboard",
  courses: "Courses",
  book: "Book",
  books: "Books",
  myBatches: "My Batches & Enrollments",
  currentAffairs: "Current Affairs & Quizzes",
  tutorials: "Tutorials & Articles",
  testSeries: "Test Series & Mocks",
  myTests: "My Test",
  pyqs: "Previous Year Papers (PYQs)",
  questionAnswer: "Question & Answer",
  codingPractice: "Coding Practice",
  eliminationTechniques: "Elimination Techniques",
  myTransactions: "My Transactions",
} as const;

export type MenuLabelKey = keyof typeof MENU_LABELS;

/** Canonical in-app destinations that are shared by web and Expo. */
export const MENU_PATHS = {
  book: "/books",
  questionAnswer: "/question-answer",
  eliminationTechniques: "/iet",
  myTransactions: "/transactions",
} as const;
