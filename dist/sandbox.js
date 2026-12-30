// apps/artworks-studio-plugins-public/artworks-studio-plugin-effect-particles/src/index.ts
var protocolVersion = 1;
var pluginId = "artworks-studio-plugin-effect-particles";
var providerId = "community-scene-particles";
var providers = [{
  id: providerId,
  displayName: "Community Flying Particles",
  pluginId,
  priority: 100,
  replacesKinds: ["particles"],
  defaults: { intensity: 0.5, speed: 1.2, size: 0.06, windSensitivity: 0.45 },
  schema: [
    { key: "intensity", label: "Dichte", type: "number", min: 0, max: 1, step: 0.05 },
    { key: "speed", label: "Geschwindigkeit", type: "number", min: 0, max: 5, step: 0.1 },
    { key: "size", label: "Partikelgr\xF6\xDFe", type: "number", min: 0.01, max: 0.5, step: 0.01 },
    { key: "windSensitivity", label: "Windempfindlichkeit", type: "number", min: 0, max: 1, step: 0.05 }
  ],
  environmentCells: { cellSize: 2.4, maxCells: 2200, qualityRatios: { low: 0.17, medium: 0.45, high: 1 } }
}];
function createParticles(input) {
  if (!input.context || !input.config || !input.instance || !Array.isArray(input.hostData?.environmentCells)) {
    throw new TypeError("Particle generation requires host environment cells");
  }
  const { context, config, instance } = input;
  const segment = context.environmentSegment?.segment ?? {
    ...context.bounds,
    frame: { matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] }
  };
  const matrix = segment.frame.matrix;
  const seed = instance.seed ?? 1;
  const intensity = typeof config.intensity === "number" ? Math.max(0, Math.min(1, config.intensity)) : 0.6;
  const speed = typeof config.speed === "number" ? Math.max(0, config.speed) : 1.2;
  const size = typeof config.size === "number" ? Math.max(0.01, config.size) : 0.06;
  const countLimit = context.qualityLevel === "high" ? 2200 : context.qualityLevel === "medium" ? 1100 : 420;
  const particles = input.hostData.environmentCells.slice(0, countLimit).flatMap((cell, index) => {
    const sample = ((seed ^ Math.imul(index + 1, 73244475)) >>> 0) / 4294967295;
    if (sample > intensity) return [];
    const y = 6 + index % 18 * 0.7;
    return [{
      key: `${instance.instanceId}-particles-${index}`,
      position: [
        matrix[0] * cell.x + matrix[4] * y + matrix[8] * cell.z + matrix[12],
        matrix[1] * cell.x + matrix[5] * y + matrix[9] * cell.z + matrix[13],
        matrix[2] * cell.x + matrix[6] * y + matrix[10] * cell.z + matrix[14]
      ],
      velocity: [0.25 + sample * 0.6, 0.08 + sample * 0.2, (sample - 0.5) * 0.4],
      size,
      color: "#d6c28b",
      opacity: 0.78
    }];
  });
  const windSensitivity = typeof config.windSensitivity === "number" ? config.windSensitivity : 0.45;
  return { kind: "particles", particles, volume: { width: segment.width, height: 12, depth: segment.depth }, speed, windSensitivity };
}
var src_default = {
  evaluate(input) {
    if (input.protocolVersion !== protocolVersion) throw new TypeError("Invalid particle sandbox request");
    if (input.operation === "describe-scene-effects") {
      if (input.pluginId !== pluginId) throw new TypeError("Invalid particle sandbox plugin id");
      return { protocolVersion, providers };
    }
    if (input.operation !== "scene-effects" || input.providerId !== providerId) {
      throw new TypeError("Unsupported particle sandbox operation");
    }
    return { protocolVersion, effects: [createParticles(input)] };
  }
};
export {
  src_default as default
};
