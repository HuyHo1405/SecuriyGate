module.exports = {
  ignoreFiles: ["**/generated/**", "**/node_modules/**", "**/.next/**", "**/dist/**"],
  rules: {
    "color-no-hex": true,
    "color-named": "never",
    "function-disallowed-list": [
      "rgb",
      "rgba",
      "hsl",
      "hsla",
      "hwb",
      "lab",
      "lch",
      "oklch",
      "oklab"
    ],
    "declaration-property-value-disallowed-list": {
      "/^.*$/": ["/var\\(--color-/"]
    },
    "declaration-property-unit-disallowed-list": {
      "/^(padding|margin|gap|row-gap|column-gap|border-radius)/": [
        "px",
        "rem",
        "em"
      ]
    },
    "declaration-no-important": true,
    "block-no-empty": true,
    "no-duplicate-selectors": true,
    "property-no-unknown": true,
    "unit-no-unknown": true,
    "declaration-block-no-duplicate-properties": [
      true,
      { "ignore": ["consecutive-duplicates-with-different-values"] }
    ]
  }
};
