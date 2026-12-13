export type FrontEffectIntensity = "subtle" | "balanced" | "super_active";
export type FrontEffectTheme =
  | "aurora_ai"
  | "cyber_blue"
  | "neural_violet"
  | "emerald_matrix";

export interface FrontEffectConfig {
  enabled: boolean;
  mouseEnabled: boolean;
  neuralNetEnabled: boolean;
  matrixStreamsEnabled: boolean;
  intensity: FrontEffectIntensity;
  theme: FrontEffectTheme;
}

export const DEFAULT_FRONT_EFFECT_CONFIG: FrontEffectConfig = {
  enabled: true,
  mouseEnabled: true,
  neuralNetEnabled: true,
  matrixStreamsEnabled: true,
  intensity: "super_active",
  theme: "aurora_ai",
};

export function parseFrontEffectFromSettings(
  settings: Record<string, string> | null | undefined
): FrontEffectConfig {
  if (!settings) return DEFAULT_FRONT_EFFECT_CONFIG;
  const parseBool = (val: string | undefined, fallback: boolean) => {
    if (val === undefined || val === "") return fallback;
    return val === "true" || val === "1";
  };

  const intensity =
    settings.front_effect_intensity === "subtle" ||
    settings.front_effect_intensity === "balanced" ||
    settings.front_effect_intensity === "super_active"
      ? settings.front_effect_intensity
      : DEFAULT_FRONT_EFFECT_CONFIG.intensity;

  const theme =
    settings.front_effect_theme === "aurora_ai" ||
    settings.front_effect_theme === "cyber_blue" ||
    settings.front_effect_theme === "neural_violet" ||
    settings.front_effect_theme === "emerald_matrix"
      ? settings.front_effect_theme
      : DEFAULT_FRONT_EFFECT_CONFIG.theme;

  return {
    enabled: parseBool(settings.front_effect_enabled, true),
    mouseEnabled: parseBool(settings.front_effect_mouse_enabled, true),
    neuralNetEnabled: parseBool(settings.front_effect_neural_net, true),
    matrixStreamsEnabled: parseBool(settings.front_effect_matrix_streams, true),
    intensity,
    theme,
  };
}

export const FRONT_EFFECT_THEME_PALETTES: Record<
  FrontEffectTheme,
  {
    label: string;
    primaryRgb: string;
    secondaryRgb: string;
    accentRgb: string;
    orb1: string;
    orb2: string;
    orb3: string;
  }
> = {
  aurora_ai: {
    label: "Aurora AI (Cyan + Blue + Violet)",
    primaryRgb: "56, 189, 248",
    secondaryRgb: "59, 130, 246",
    accentRgb: "168, 85, 247",
    orb1: "rgba(37, 99, 235, 0.22)",
    orb2: "rgba(124, 58, 237, 0.20)",
    orb3: "rgba(6, 182, 212, 0.16)",
  },
  cyber_blue: {
    label: "Cybernetic Electric Blue",
    primaryRgb: "34, 211, 238",
    secondaryRgb: "37, 99, 235",
    accentRgb: "96, 165, 250",
    orb1: "rgba(0, 102, 255, 0.24)",
    orb2: "rgba(14, 165, 233, 0.20)",
    orb3: "rgba(56, 189, 248, 0.14)",
  },
  neural_violet: {
    label: "Neural Quantum Violet",
    primaryRgb: "192, 132, 252",
    secondaryRgb: "124, 58, 237",
    accentRgb: "236, 72, 153",
    orb1: "rgba(124, 58, 237, 0.24)",
    orb2: "rgba(168, 85, 247, 0.18)",
    orb3: "rgba(99, 102, 241, 0.18)",
  },
  emerald_matrix: {
    label: "Emerald AI Matrix",
    primaryRgb: "52, 211, 153",
    secondaryRgb: "16, 185, 129",
    accentRgb: "56, 189, 248",
    orb1: "rgba(16, 185, 129, 0.20)",
    orb2: "rgba(6, 182, 212, 0.16)",
    orb3: "rgba(5, 150, 105, 0.18)",
  },
};
