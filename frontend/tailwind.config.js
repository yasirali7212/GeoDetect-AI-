/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        rail: "#0f0f10",
        canvas: "#141415",
        surface: "#19191b",
        raised: "#232325",
        hairline: "rgba(237, 237, 237, 0.08)",
        "hairline-strong": "rgba(237, 237, 237, 0.14)",
        ink: {
          primary: "#ededed",
          secondary: "#a1a1a6",
          muted: "#85858b",
        },
        accent: {
          DEFAULT: "#38bdf8",
          dim: "rgba(56, 189, 248, 0.12)",
        },
        status: {
          ok: "#4cc38a",
          err: "#e5484d",
          warn: "#f5a623",
        },
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "-apple-system", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      transitionTimingFunction: {
        instrument: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
