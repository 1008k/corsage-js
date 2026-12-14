// HTML attributes are the only settings needed by the default entry point.
export const settingKeys = {
  include: "include",
  placement: "placement",
  "theme-color-mode": "themeColorMode",
  "placement-target": "placementTarget",
  custom: "custom",
};

export function htmlSettings(attributes) {
  const settings = {};
  for (const [key, attribute] of Object.entries(settingKeys)) {
    if (Object.hasOwn(attributes, attribute)) settings[key] = attributes[attribute];
  }
  return settings;
}
