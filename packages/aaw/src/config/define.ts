export type ConfigPath = string | readonly string[];

export type DriverCapability = "dom" | "network" | (string & {});

export type DriverFactory = {
  readonly capability: DriverCapability;
  readonly id: string;
};

export type PublicConfigInput = {
  readonly specs: ConfigPath;
  readonly glossary: ConfigPath;
  readonly bindings: ConfigPath;
  readonly drivers: Readonly<Record<string, DriverFactory | undefined>>;
};

export type PublicConfig = {
  readonly specs: ConfigPath;
  readonly glossary: ConfigPath;
  readonly bindings: ConfigPath;
  readonly drivers: Readonly<Record<string, DriverFactory>>;
};

export function defineConfig(config: PublicConfigInput): PublicConfig {
  return {
    specs: requirePath(config.specs, "specs"),
    glossary: requirePath(config.glossary, "glossary"),
    bindings: requirePath(config.bindings, "bindings"),
    drivers: drivers(config.drivers),
  };
}

export function playwright(): DriverFactory {
  return {
    capability: "dom",
    id: "playwright",
  };
}

export function msw(): DriverFactory {
  return {
    capability: "network",
    id: "msw",
  };
}

function drivers(value: PublicConfigInput["drivers"]): Readonly<Record<string, DriverFactory>> {
  const entries = Object.entries(value).flatMap(([capability, driver]) =>
    driver === undefined ? [] : [[capability, driver] as const],
  );
  const mismatch = entries.find(([capability, driver]) => driver.capability !== capability);

  if (mismatch !== undefined) {
    const [capability, driver] = mismatch;

    throw new Error(
      `Driver "${driver.id}" declares capability "${driver.capability}" but is configured as "${capability}".`,
    );
  }

  return Object.fromEntries(entries);
}

function requirePath(value: ConfigPath, field: string): ConfigPath {
  if (typeof value === "string" && value.length > 0) {
    return value;
  }

  if (isPathArray(value)) {
    return value;
  }

  throw new Error(`Config field "${field}" must be a string or string array.`);
}

function isPathArray(value: ConfigPath): value is readonly string[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item): item is string => typeof item === "string" && item.length > 0)
  );
}
