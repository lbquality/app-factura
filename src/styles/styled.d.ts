import "styled-components";

// Extender el tema por defecto de styled-components
declare module "styled-components" {
  export interface DefaultTheme {
    primary: string;
    primaryDark: string;
    primaryLight: string;
    secondary: string;
    success: string;
    warning: string;
    danger: string;
    background: string;
    surface: string;
    border: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    shadow: string;
    shadowLg: string;
    radius: string;
    radiusLg: string;
  }
}
