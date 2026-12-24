import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { WebView } from "react-native-webview";
import type {
  ShouldStartLoadRequest,
  ShouldStartLoadRequestEvent,
  WebViewErrorEvent,
  WebViewHttpErrorEvent,
  WebViewMessageEvent,
} from "react-native-webview/lib/WebViewTypes";
import { useTheme } from "../../theme/ThemeProvider";
import { extractReadableHtml } from "../../lib/html-fallback";
import { prepareHtmlForWebView } from "../../lib/html-webview";
import { openWebUrl } from "../../lib/web-links";

export interface SandboxedHtmlWebViewProps {
  html: string;
  title?: string;
  /** Opens the same lesson on the web (full-screen browser fallback). */
  onOpenInBrowser?: () => void | Promise<void>;
  openingInBrowser?: boolean;
  browserError?: string | null;
  /** Fixed height for embedded use (e.g. inside a scrollable Rosera lesson). */
  embeddedHeight?: number;
  /** Expand WebView height to match module height messages for single-page scroll. */
  autoHeight?: boolean;
  /** Optional progress callback (0..1) reported by the module. */
  onProgress?: (value: number) => void;
}

function isLocalDocumentUrl(url: string): boolean {
  return (
    url === "about:blank" ||
    url.startsWith("about:blank#") ||
    url.startsWith("about:srcdoc") ||
    url.startsWith("data:text/html")
  );
}

/**
 * Native Android/iOS renderer for imported full-HTML tutorial modules.
 *
 * Scripts run inside the isolated WebView process, never in the React Native
 * context. File access, universal file access, DOM storage and automatic
 * popups are disabled. Navigation away from the local HTML document is
 * intercepted and opened in the system browser instead of taking over the
 * WebView, and any load failure shows a readable native fallback.
 */
export function SandboxedHtmlWebView({
  html,
  title,
  onOpenInBrowser,
  openingInBrowser = false,
  browserError = null,
  embeddedHeight,
  autoHeight = false,
  onProgress,
}: SandboxedHtmlWebViewProps) {
  const { colors, isDark } = useTheme();
  const webViewRef = useRef<WebView | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [contentHeight, setContentHeight] = useState<number>(380);
  const preparedHtml = useMemo(() => prepareHtmlForWebView(html), [html]);
  const readable = useMemo(() => extractReadableHtml(html), [html]);

  const sendThemeToWebView = (dark: boolean) => {
    const theme = dark ? "dark" : "light";
    webViewRef.current?.injectJavaScript(
      `try{window.postMessage({type:"ab-theme",theme:"${theme}"},"*");document.documentElement.setAttribute("data-theme","${theme}");document.documentElement.classList.toggle("dark",${dark});document.documentElement.style.colorScheme="${theme}";}catch(e){}true;`
    );
  };

  useEffect(() => {
    if (!loading) {
      sendThemeToWebView(Boolean(isDark));
    }
  }, [isDark, loading]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (!data || typeof data !== "object") return;
      if (data.source === "aspirantbook-notes") {
        if (data.type === "ready") {
          sendThemeToWebView(Boolean(isDark));
          return;
        }
        if (data.type === "height" && typeof data.height === "number" && Number.isFinite(data.height)) {
          const next = Math.max(380, Math.min(Math.round(data.height), 100000));
          setContentHeight((prev) => (Math.abs(prev - next) > 10 ? next : prev));
          return;
        }
        if (data.type === "progress" && typeof data.value === "number" && Number.isFinite(data.value)) {
          onProgress?.(Math.max(0, Math.min(1, data.value)));
          return;
        }
      }
      if (data.type === "ROSERA_IFRAME_RESIZE" && typeof data.height === "number" && Number.isFinite(data.height)) {
        const next = Math.max(380, Math.min(Math.round(data.height), 100000));
        setContentHeight((prev) => (Math.abs(prev - next) > 10 ? next : prev));
      }
    } catch {
      // Ignore non-JSON messages
    }
  };

  const openExternal = async (url: string) => {
    setLoadError(null);
    const result = await openWebUrl(url, "tutorial_lesson_external");
    if (!result.success) {
      setLoadError(
        result.message || result.error || "Could not open this link in the browser."
      );
    }
  };

  const handleShouldStartLoad = (
    event: ShouldStartLoadRequest | ShouldStartLoadRequestEvent
  ) => {
    const url = "nativeEvent" in event ? event.nativeEvent.url : event.url;
    if (isLocalDocumentUrl(url)) {
      return true;
    }
    if (/^https?:\/\//i.test(url)) {
      void openExternal(url);
      return false;
    }
    setLoadError("This link is blocked for safety.");
    return false;
  };

  const handleError = (event: WebViewErrorEvent) => {
    setLoading(false);
    setLoadError(
      event.nativeEvent.description || "The interactive module could not be loaded."
    );
  };

  const handleHttpError = (event: WebViewHttpErrorEvent) => {
    setLoading(false);
    setLoadError(
      event.nativeEvent.description ||
        `The interactive module failed to load (HTTP ${event.nativeEvent.statusCode}).`
    );
  };

  const renderFallback = () => {
    const fallbackBlocks = readable.blocks.filter(
      (block) => !(block.type === "heading" && readable.title && block.text === readable.title)
    );

    return (
      <ScrollView
        style={[styles.fallbackScroll, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.fallbackContent}
        testID="tutorial-html-native-fallback"
      >
        <Text style={[styles.badge, { color: colors.primary }]}>STUDY CONTENT</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {readable.title || title || "Interactive module"}
        </Text>
        {readable.description ? (
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {readable.description}
          </Text>
        ) : null}
        {fallbackBlocks.map((block, idx) => {
          if (block.type === "heading") {
            const size = block.level === 1 ? 21 : block.level === 2 ? 18 : 16;
            return (
              <Text
                key={idx}
                style={[styles.heading, { fontSize: size, color: colors.textPrimary }]}
              >
                {block.text}
              </Text>
            );
          }
          if (block.type === "list") {
            return (
              <View key={idx} style={styles.list}>
                {(block.items || []).map((item, itemIdx) => (
                  <View key={itemIdx} style={styles.listRow}>
                    <View style={[styles.bullet, { backgroundColor: colors.primary }]} />
                    <Text style={[styles.listText, { color: colors.textPrimary }]}>
                      {item}
                    </Text>
                  </View>
                ))}
              </View>
            );
          }
          return (
            <Text key={idx} style={[styles.paragraph, { color: colors.textPrimary }]}>
              {block.text}
            </Text>
          );
        })}

        <View style={styles.fallbackNoteBox}>
          <Text style={[styles.fallbackNote, { color: colors.textSecondary }]}>
            {loadError || "This interactive module is available on the web version."}
          </Text>
        </View>

        {onOpenInBrowser ? (
          <TouchableOpacity
            style={[
              styles.openButton,
              { backgroundColor: colors.primary },
              openingInBrowser ? styles.disabled : null,
            ]}
            onPress={() => {
              void onOpenInBrowser();
            }}
            disabled={openingInBrowser}
            accessibilityRole="button"
            accessibilityLabel="Open interactive module in browser"
            testID="tutorial-html-open-browser"
          >
            <Text style={[styles.openButtonText, { color: colors.textInverted }]}>
              {openingInBrowser ? "Opening…" : "Open interactive module"}
            </Text>
          </TouchableOpacity>
        ) : null}

        {browserError ? (
          <Text style={[styles.errorText, { color: colors.danger }]}>{browserError}</Text>
        ) : null}
      </ScrollView>
    );
  };

  if (!preparedHtml || loadError) {
    return renderFallback();
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          height: autoHeight ? contentHeight : embeddedHeight,
        },
      ]}
    >
      <WebView
        ref={webViewRef}
        testID="tutorial-html-webview"
        source={{ html: preparedHtml }}
        originWhitelist={["*"]}
        javaScriptEnabled
        domStorageEnabled={false}
        allowFileAccess={false}
        allowFileAccessFromFileURLs={false}
        allowUniversalAccessFromFileURLs={false}
        javaScriptCanOpenWindowsAutomatically={false}
        setSupportMultipleWindows={false}
        mixedContentMode="never"
        allowsInlineMediaPlayback={false}
        mediaPlaybackRequiresUserAction
        onShouldStartLoadWithRequest={handleShouldStartLoad}
        onMessage={handleMessage}
        onLoadStart={() => {
          setLoadError(null);
          setLoading(true);
        }}
        onLoadEnd={() => {
          setLoading(false);
          sendThemeToWebView(Boolean(isDark));
        }}
        onError={handleError}
        onHttpError={handleHttpError}
        style={styles.webView}
        containerStyle={styles.webViewContainer}
      />
      {loading ? (
        <View
          pointerEvents="none"
          style={[styles.loadingOverlay, { backgroundColor: colors.background }]}
          testID="tutorial-html-loading"
        >
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textMuted }]}>
            Loading interactive module...
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 240,
    overflow: "hidden",
  },
  webView: {
    flex: 1,
    backgroundColor: "transparent",
  },
  webViewContainer: {
    flex: 1,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
  },
  fallbackScroll: {
    flex: 1,
  },
  fallbackContent: {
    padding: 18,
    paddingBottom: 32,
  },
  badge: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    lineHeight: 26,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 12,
  },
  heading: {
    fontWeight: "700",
    marginTop: 10,
    marginBottom: 6,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 10,
  },
  list: {
    marginBottom: 14,
    gap: 8,
  },
  listRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 8,
  },
  listText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
  },
  fallbackNoteBox: {
    marginTop: 12,
  },
  fallbackNote: {
    fontSize: 13,
    lineHeight: 19,
  },
  openButton: {
    minHeight: 46,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    marginTop: 16,
  },
  disabled: {
    opacity: 0.65,
  },
  openButtonText: {
    fontSize: 15,
    fontWeight: "700",
  },
  errorText: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 10,
  },
});
