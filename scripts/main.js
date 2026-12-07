let pulseShader = null;
let nightShader = null;

// Pon en true mientras pruebas para forzar la noche ultra oscura aunque el mapa no tenga lighting
const FORCE_NIGHT_TEST = true;

const defaultVert = `
    attribute vec4 a_position;
    attribute vec4 a_color;
    attribute vec2 a_texCoord0;
    uniform mat4 u_projTrans;
    varying vec4 v_color;
    varying vec2 v_texCoords;
    void main() {
        v_color = a_color;
        v_texCoords = a_texCoord0;
        gl_Position = u_projTrans * a_position;
    }
`;

function compileFrag(mod, fileName) {
    const f = mod.root.child("shaders").child(fileName);
    if (!f || !f.exists()) {
        Log.warn("[ShaderTest 0.1.3 BETA] Falta archivo: shaders/" + fileName);
        return null;
    }
    return new Shader(defaultVert, f.readString());
}

function loadShaders() {
    const mod = Vars.mods.getMod("shader-test-ios");
    if (!mod) {
        Log.warn("[ShaderTest 0.1.3 BETA] No se encontró el mod 'shader-test-ios'.");
        return;
    }

    pulseShader = compileFrag(mod, "pulse.frag");
    nightShader = compileFrag(mod, "night_dark.frag");

    Log.info("[ShaderTest 0.1.3 BETA] pulseShader=" + (pulseShader != null) + ", nightShader=" + (nightShader != null));
}

function drawWithShader(shader, color, fn) {
    if (!shader) {
        fn();
        return;
    }
    const prevColor = Draw.getColor().cpy();
    if (color) Draw.color(color);
    Draw.shader(shader);
    try {
        fn();
    } finally {
        Draw.shader();
        Draw.color(prevColor);
    }
}

function drawPulseMode(mode, color, fn) {
    if (!pulseShader) {
        fn();
        return;
    }
    const prevColor = Draw.getColor().cpy();
    if (color) Draw.color(color);
    Draw.shader(pulseShader);
    pulseShader.bind();
    pulseShader.setUniformi("u_mode", mode);
    try {
        fn();
    } finally {
        Draw.shader();
        Draw.color(prevColor);
    }
}

function isNightOrDark() {
    if (FORCE_NIGHT_TEST) return true;
    if (!Vars.state || !Vars.state.isGame()) return false;
    const hasLighting = Vars.state.rules && Vars.state.rules.lighting;
    const ambientAlpha = (Vars.state.rules && Vars.state.rules.ambientLight)
        ? Vars.state.rules.ambientLight.a
        : 0;
    return Boolean(hasLighting || ambientAlpha > 0.25);
}

Events.on(ClientLoadEvent, () => {
    try {
        loadShaders();
    } catch (e) {
        Log.err("[ShaderTest 0.1.3 BETA] Error al compilar: " + e);
    }
});

Events.run(Trigger.draw, () => {
    if (!Vars.state.isGame()) return;

    const prevZ = Draw.z();
    const cx = Core.camera.position.x;
    const cy = Core.camera.position.y;

    try {
        Draw.z(Layer.effect + 10);

        // 1. Reflejo de agua a la izquierda (u_mode = 1)
        drawPulseMode(1, Color.white, () => {
            Draw.rect(Core.atlas.white(), cx - 80, cy + 20, 96, 96);
        });

        // 2. Sombra negra de 12 baldosas (96 unidades) a 45° abajo-izquierda, 25% transparente (0.75 alfa)
        const shadowLength = 12 * Vars.tilesize; // 96 unidades
        const shadowWidth = 36;
        const step45 = shadowLength * 0.35;

        drawPulseMode(0, Color.white, () => {
            Draw.rect(
                Core.atlas.white(),
                cx + 45 - step45,
                cy - step45,
                shadowLength,
                shadowWidth,
                -135
            );
        });

        // 3. Noche ultra oscura (shaders/night_dark.frag)
        if (isNightOrDark() && nightShader) {
            const viewW = Core.camera.width * Core.camera.zoom + 200;
            const viewH = Core.camera.height * Core.camera.zoom + 200;

            drawWithShader(nightShader, new Color(1, 1, 1, 1.0), () => {
                Draw.rect(Core.atlas.white(), cx, cy, viewW, viewH);
            });

            // Halos alrededor de bloques emisores de luz
            const searchRadius = Math.max(viewW, viewH) * 0.65;
            Vars.indexer.eachBlock(null, cx, cy, searchRadius, tile => {
                if (!tile || !tile.block) return;
                const emits = tile.block.emitLight || (tile.block.lightRadius && tile.block.lightRadius > 0);
                if (!emits) return;

                const r = (tile.block.lightRadius || 60) * 1.4;
                Draw.z(Layer.light + 5);
                Draw.color(new Color(1.0, 0.92, 0.72, 0.35));
                Fill.circle(tile.drawx(), tile.drawy(), r);
                Draw.color();
                Draw.z(Layer.effect + 10);
            });
        }
    } finally {
        Draw.z(prevZ);
    }
});