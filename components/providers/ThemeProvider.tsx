"use client"

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react"

export type Theme = "light" | "sepia" | "dark"

interface ThemeContextType {
    theme: Theme
    toggleTheme: () => void
    setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

function applyThemeToDocument(nextTheme: Theme) {
    if (typeof document === "undefined") return
    document.documentElement.dataset.theme = nextTheme
    document.documentElement.classList.toggle("dark", nextTheme === "dark")
}

function readStoredTheme(): Theme {
    if (typeof window === "undefined") return "light"
    try {
        const saved = localStorage.getItem("ts_theme")
        if (saved === "dark" || saved === "sepia" || saved === "light") return saved
    } catch {}
    return "light"
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setThemeState] = useState<Theme>(() => {
        if (typeof document === "undefined") return "light"
        const attr = document.documentElement.dataset.theme
        if (attr === "dark" || attr === "sepia" || attr === "light") return attr
        return document.documentElement.classList.contains("dark") ? "dark" : "light"
    })

    useEffect(() => {
        const nextTheme = readStoredTheme()
        setThemeState(nextTheme)
        applyThemeToDocument(nextTheme)
    }, [])

    const setTheme = useCallback((newTheme: Theme) => {
        setThemeState(newTheme)
        try {
            localStorage.setItem("ts_theme", newTheme)
        } catch {}
        applyThemeToDocument(newTheme)
    }, [])

    const toggleTheme = useCallback(() => {
        setThemeState((prev) => {
            const nextTheme: Theme = prev === "dark" ? "light" : "dark"
            try {
                localStorage.setItem("ts_theme", nextTheme)
            } catch {}
            applyThemeToDocument(nextTheme)
            return nextTheme
        })
    }, [])

    const contextValue = useMemo(
        () => ({ theme, toggleTheme, setTheme }),
        [theme, toggleTheme, setTheme]
    )

    return (
        <ThemeContext.Provider value={contextValue}>
            {children}
        </ThemeContext.Provider>
    )
}

export function useTheme() {
    const context = useContext(ThemeContext)
    if (!context) {
        throw new Error("useTheme must be used within a ThemeProvider")
    }
    return context
}
