import React, { Component, ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";
import {
  parseRoseraBlock,
  normalizeRoseraBlock,
  ParsedRoseraBlock,
  isFullDocumentHtml,
} from "../../lib/rosera-parser";
import { extractReadableHtml } from "../../lib/html-fallback";

export { parseRoseraBlock };
export type { ParsedRoseraBlock };

export interface RoseraBlock {
  type: string;
  text?: string;
  level?: number;
  items?: string[];
  language?: string;
  code?: string;
  html?: string;
  calloutType?: "info" | "warning" | "tip";
  url?: string;
  caption?: string;
  headers?: string[];
  rows?: string[][];
  question?: string;
  options?: string[];
  correctOptionIndex?: number;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class RoseraErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    // Log error internally without crashing the UI
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <View style={styles.fallbackContainer} testID="rosera-error-fallback">
            <Text style={styles.fallbackText}>[Content block could not be displayed]</Text>
          </View>
        )
      );
    }
    return this.props.children;
  }
}

interface RoseraBlockRendererProps {
  block: any;
  index: number;
  textColor?: string;
}

export function RoseraBlockRenderer({ block, index, textColor = "#1e293b" }: RoseraBlockRendererProps) {
  // Guard against malformed non-object or null blocks
  if (!block || typeof block !== "object") {
    return (
      <View style={styles.fallbackContainer} testID={`rosera-malformed-${index}`}>
        <Text style={styles.fallbackText}>[Invalid block data]</Text>
      </View>
    );
  }

  const normalized = normalizeRoseraBlock(block);
  const blockType =
    typeof normalized?.type === "string" ? normalized.type.toLowerCase() : "unknown";

  switch (blockType) {
    case "heading": {
      const level = typeof normalized.level === "number" && normalized.level >= 1 && normalized.level <= 6 ? normalized.level : 2;
      const fontSize = level === 1 ? 22 : level === 2 ? 18 : 16;
      const text = typeof normalized.text === "string" ? normalized.text : "";
      return (
        <Text key={index} style={[styles.heading, { fontSize, color: textColor }]}>
          {text}
        </Text>
      );
    }

    case "paragraph": {
      const text = typeof normalized.text === "string" ? normalized.text : "";
      return (
        <Text key={index} style={[styles.paragraph, { color: textColor }]}>
          {text}
        </Text>
      );
    }

    case "list": {
      const items = Array.isArray(normalized.items) ? normalized.items : [];
      return (
        <View key={index} style={styles.listContainer}>
          {items.map((item: any, i: number) => (
            <View key={i} style={styles.listItem}>
              <Text style={[styles.bullet, { color: textColor }]}>• </Text>
              <Text style={[styles.listText, { color: textColor }]}>
                {typeof item === "string" ? item : ""}
              </Text>
            </View>
          ))}
        </View>
      );
    }

    case "callout": {
      const text = typeof normalized.text === "string" ? normalized.text : "";
      return (
        <View key={index} style={styles.callout}>
          <Text style={styles.calloutText}>{text}</Text>
        </View>
      );
    }

    case "code": {
      const code =
        typeof normalized.code === "string"
          ? normalized.code
          : typeof normalized.text === "string"
          ? normalized.text
          : "";
      return (
        <View key={index} style={styles.codeBlock}>
          <Text style={styles.codeText}>{code}</Text>
        </View>
      );
    }

    case "html": {
      const html = typeof normalized.html === "string" ? normalized.html : "";
      const readable = extractReadableHtml(html);
      const isInteractive = isFullDocumentHtml(html) || readable.hasScripts;
      return (
        <View key={index} style={styles.htmlBlock} testID={`rosera-html-${index}`}>
          <Text style={[styles.heading, { color: textColor }]}>
            {readable.title || "Interactive module"}
          </Text>
          {readable.description ? (
            <Text style={[styles.paragraph, { color: textColor }]}>{readable.description}</Text>
          ) : null}
          {readable.blocks.slice(0, 8).map((item, bIdx) =>
            item.type === "heading" ? (
              <Text key={bIdx} style={[styles.heading, { color: textColor }]}>
                {item.text}
              </Text>
            ) : item.type === "list" ? (
              <View key={bIdx} style={styles.listContainer}>
                {(item.items || []).map((li, liIdx) => (
                  <View key={liIdx} style={styles.listItem}>
                    <Text style={[styles.bullet, { color: textColor }]}>• </Text>
                    <Text style={[styles.listText, { color: textColor }]}>{li}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text key={bIdx} style={[styles.paragraph, { color: textColor }]}>
                {item.text}
              </Text>
            )
          )}
          {isInteractive ? (
            <Text style={styles.htmlHint}>
              Open this lesson in the AspirantBook app or website to use the interactive module.
            </Text>
          ) : null}
        </View>
      );
    }

    default: {
      // Safe fallback for unknown or future block types: display readable text if present
      if (typeof normalized.text === "string" && normalized.text.trim().length > 0) {
        return (
          <Text key={index} style={[styles.paragraph, { color: textColor }]} testID={`rosera-unknown-${index}`}>
            {normalized.text}
          </Text>
        );
      }
      return (
        <View key={index} style={styles.unknownFallback} testID={`rosera-unknown-${index}`}>
          <Text style={styles.unknownText}>[Unsupported content block: {String(normalized.type)}]</Text>
        </View>
      );
    }
  }
}

export function SafeRoseraRenderer({ blocks, textColor }: { blocks: any[]; textColor?: string }) {
  if (!Array.isArray(blocks)) {
    return (
      <View style={styles.fallbackContainer} testID="rosera-empty-fallback">
        <Text style={styles.fallbackText}>[No content blocks]</Text>
      </View>
    );
  }

  return (
    <RoseraErrorBoundary>
      <View style={styles.container}>
        {blocks.map((block, idx) => (
          <RoseraBlockRenderer key={idx} block={block} index={idx} textColor={textColor} />
        ))}
      </View>
    </RoseraErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  heading: {
    fontWeight: "bold",
    marginVertical: 8,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 22,
    marginVertical: 6,
  },
  listContainer: {
    marginVertical: 6,
    paddingLeft: 8,
  },
  listItem: {
    flexDirection: "row",
    marginVertical: 2,
  },
  bullet: {
    fontSize: 15,
    fontWeight: "bold",
  },
  listText: {
    fontSize: 15,
    lineHeight: 22,
    flex: 1,
  },
  callout: {
    backgroundColor: "#f0fdf4",
    borderColor: "#86efac",
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
  },
  calloutText: {
    color: "#166534",
    fontSize: 14,
    lineHeight: 20,
  },
  codeBlock: {
    backgroundColor: "#1e293b",
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
  },
  codeText: {
    color: "#f8fafc",
    fontFamily: "monospace",
    fontSize: 13,
  },
  htmlBlock: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    padding: 12,
    marginVertical: 8,
  },
  htmlHint: {
    fontSize: 12,
    lineHeight: 17,
    color: "#64748b",
    marginTop: 6,
  },
  fallbackContainer: {
    padding: 12,
    backgroundColor: "#fef2f2",
    borderRadius: 8,
    marginVertical: 6,
  },
  fallbackText: {
    color: "#991b1b",
    fontSize: 12,
    fontStyle: "italic",
  },
  unknownFallback: {
    padding: 8,
    backgroundColor: "#f8fafc",
    borderRadius: 6,
    marginVertical: 4,
  },
  unknownText: {
    color: "#64748b",
    fontSize: 12,
  },
});
