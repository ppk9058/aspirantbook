import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "../src/theme/ThemeProvider";
import { AuthProvider, UserProfile } from "../src/context/AuthContext";
import { GoalProvider } from "../src/context/GoalContext";
import { Storage } from "../src/lib/storage";
import ExamSeriesDetailScreen from "../src/app/tests/series/[id]";

const { __setMockParams, __mockPush } = require("expo-router");

function createWrapper(initialUser?: UserProfile) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });

  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <ThemeProvider skipStorage>
          <AuthProvider
            skipStorage={initialUser !== undefined}
            initialUser={initialUser ?? null}
          >
            <GoalProvider skipStorage>{children}</GoalProvider>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    );
  };
}

function paidSeriesPayload() {
  return {
    ok: true,
    status: 200,
    json: async () => ({
      ok: true,
      data: {
        series: {
          id: "series-paid",
          slug: "bpsc-full-series",
          title: "BPSC Full Test Series",
          category: "BPSC",
          examName: "BPSC",
          description: "Full length mocks for BPSC prelims.",
          languages: ["English", "Hindi"],
          highlights: ["Full length mocks", "Detailed solutions"],
          totalTests: 2,
          freeTests: 1,
          isFree: false,
          isPro: true,
          price: 99,
          originalPrice: 499,
          displayConfig: {
            journey: {
              enabled: true,
              heading: "How this series works",
              headingHighlight: "smarter",
              steps: [
                {
                  id: "step-1",
                  badge: "Step 01",
                  title: "Attempt",
                  description: "Take the test online",
                  icon: "attempt",
                  accent: "blue",
                },
              ],
            },
            hero: {
              ribbonText: "ONLINE",
              badgeText: "NEW",
              discountLabel: "",
              exploreLabel: "EXPLORE",
            },
          },
        },
        tests: [
          {
            id: "t-free",
            title: "BPSC Free Sample Mock",
            slug: "t-free",
            testType: "FULL_MOCK",
            accessMode: "FREE",
            isFree: true,
            durationMinutes: 120,
            totalQuestions: 150,
            totalMarks: 150,
            order: 1,
            languages: ["English", "Hindi"],
            syllabus: "Indian Polity, History",
            syllabusHi: "भारतीय राजव्यवस्था, इतिहास",
            userStatus: { status: "NOT_STARTED" },
          },
          {
            id: "t-pro",
            title: "BPSC Pro Full Mock 01",
            slug: "t-pro",
            testType: "FULL_MOCK",
            accessMode: "PRO",
            isFree: false,
            durationMinutes: 120,
            totalQuestions: 150,
            totalMarks: 150,
            order: 2,
            languages: ["English", "Hindi"],
            userStatus: { status: "NOT_STARTED" },
          },
        ],
        isEnrolled: false,
      },
    }),
  } as any;
}

describe("T3: Test Series card redesign (mobile)", () => {
  let originalFetch: typeof global.fetch;

  beforeEach(async () => {
    jest.clearAllMocks();
    originalFetch = global.fetch;
    __setMockParams({ id: "series-paid" });
    await Storage.clearAllAuthTokens();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("renders the approved card anatomy, sticky price bar and locks PRO tests for guests", async () => {
    global.fetch = jest.fn().mockResolvedValue(paidSeriesPayload());

    render(<ExamSeriesDetailScreen />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getAllByText("BPSC Full Test Series").length).toBeGreaterThan(0);
    }, { timeout: 4000 });

    // Hero + journey band
    expect(screen.getByTestId("series-journey-step")).toBeTruthy();
    expect(screen.getAllByText("₹99").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("₹499").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("80% OFF")).toBeTruthy();
    expect(screen.getByText("2 tests included")).toBeTruthy();
    expect(screen.getAllByText("Buy Now").length).toBeGreaterThanOrEqual(1);

    // Card anatomy on both tests
    expect(screen.getAllByTestId("series-test-card").length).toBe(2);
    expect(screen.getAllByText("FULL-LENGTH MOCK TEST").length).toBe(2);
    expect(screen.getAllByText("Strict BPSC PYQ patterns").length).toBe(2);
    expect(
      screen.getAllByText("Designed as probable BPSC questions can be asked in final exam").length
    ).toBe(2);
    expect(screen.getAllByText("150 Questions").length).toBe(2);
    expect(screen.getAllByText("150 Marks").length).toBe(2);
    expect(screen.getAllByText("120 Mins").length).toBe(2);
    expect(screen.getAllByText("English, Hindi").length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("Solutions Included").length).toBe(2);
    expect(screen.getAllByText("All India Rankings").length).toBe(2);
    expect(screen.getAllByText("View Syllabus").length).toBe(2);
    expect(screen.getByText("FREE")).toBeTruthy();
    expect(screen.getByText("PRO")).toBeTruthy();

    // Free test unlocked, PRO test locked with Buy to unlock
    const startBtn = screen.getByText("Start Test");
    expect(screen.getByText("Buy to unlock")).toBeTruthy();
    expect(screen.queryByText("Unlock with Pass")).toBeNull();
    fireEvent.press(startBtn);
    expect(__mockPush).toHaveBeenCalledWith("/tests/t-free");

    // Syllabus expands with language toggle
    fireEvent.press(screen.getAllByText("View Syllabus")[0]);
    await waitFor(() => {
      expect(screen.getByText("Indian Polity, History")).toBeTruthy();
    });
    fireEvent.press(screen.getByText("हिन्दी"));
    await waitFor(() => {
      expect(screen.getByText("भारतीय राजव्यवस्था, इतिहास")).toBeTruthy();
    });
  });

  it("unlocks PRO tests and hides the buy price bar for active Pass holders", async () => {
    global.fetch = jest.fn().mockResolvedValue(paidSeriesPayload());

    render(<ExamSeriesDetailScreen />, {
      wrapper: createWrapper({ id: "pass-user", hasActivePass: true }),
    });

    await waitFor(() => {
      expect(screen.getAllByText("BPSC Full Test Series").length).toBeGreaterThan(0);
    }, { timeout: 4000 });

    expect(screen.getByText("Included in your Pass")).toBeTruthy();
    expect(screen.queryByText("Buy to unlock")).toBeNull();
    expect(screen.queryByText("Buy Now")).toBeNull();
    expect(screen.queryByText("80% OFF")).toBeNull();
    expect(screen.queryByText("2 tests included")).toBeNull();
    expect(screen.getAllByText("Start Test").length).toBe(2);
  });
});
