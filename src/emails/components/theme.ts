/** Email colours: hex approximations of the site's brand tokens (navy + green). */
export const colors = {
  page: "#f3f5f9",
  card: "#ffffff",
  navy: "#1b2a4a",
  greenOnNavy: "#7ed38f",
  green: "#3aa84c",
  greenStrong: "#23843a",
  greenSoft: "#ebf8ed",
  amberSoft: "#fff6e0",
  amberText: "#8a5a00",
  redSoft: "#fdecec",
  redText: "#a32020",
  text: "#1f2937",
  muted: "#5b6472",
  border: "#e4e8ee",
} as const;

export const font =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

/** Text styles shared by the email templates. */
export const headingStyle = { margin: "0 0 8px", fontSize: 24, lineHeight: "32px", color: colors.text } as const;
export const introStyle = { margin: "0 0 24px", fontSize: 15, lineHeight: "24px", color: colors.text } as const;
export const hintStyle = { margin: "0", fontSize: 13, lineHeight: "20px", color: colors.muted, textAlign: "center" } as const;
