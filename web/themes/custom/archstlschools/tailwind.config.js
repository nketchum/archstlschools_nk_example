/*
Tailwind - The Utility-First CSS Framework
*/

const colors = {
  transparent: "transparent",
  current: "currentColor",
  black: "#000000",
  white: "#ffffff",
  "grey-light": "#eeeeee"
};

module.exports = {
  content: [
    "./templates/**/*.twig",
    "./src/**/*.{js,ts,jsx,tsx, scss}",
  ],
  safelist: [],
  plugins: [],
  theme: {
    extend: {
      container: {
        center: true,
        padding: "1rem",
        screens: {
          sm: "576px",
          md: "768px",
          lg: "992px",
          xl: "992px",
          "2xl": "1300px",
        },
      },
      colors: {
        // Color palette.
        ...colors,

        // Semantic names.

        // Background color for images with light text overlay to ensure the
        // text is visible.
        'missing-image': colors['gray-light'],
      },
      screens: {
        xs: "320px",
        sm: "576px",
        md: "768px",
        lg: "992px",
        xl: "1300px",
      },
      fontFamily: {
        sans: ["Franklin Gothic", "sans-serif"],
        mono: ["monospace"],

      },
      fontSize: {
        xs: ".75rem", // 12px
        sm: ".875rem", // 14px
        base: "1rem", // 16px
        lg: "1.125rem", // 18px
        xl: "1.25rem", // 20px
        "2xl": "1.5rem", // 24px
        "3xl": "1.875rem", // 30px
        "4xl": "2.25rem", // 36px
        "5xl": "3rem", // 48px
        "6xl": "4rem", // 64px
      },
      fontWeight: {
        normal: 400,
        bold: 700,
      },
      options: {
        prefix: "",
        important: false,
        separator: ":",
      },
    },
  },
};
