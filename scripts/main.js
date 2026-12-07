let pulseShader = null;
let nightShader = null;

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
    if (!f.exists()) {
        Log.warn("[ShaderTest] No encontrado: shaders/" + fileName);
        return null;
    }
    return new Shader(defaultVert, f.readString());
}

function loadShaders() {
    const mod = Vars.mods.getMod("shader-test-ios");
    if (!mod) return;

    pulseShader = compileFrag(mod, "pulse.frag");
    nightShader = compileFrag(mod, "night_dark.frag");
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
        Log.info("[ShaderTest] pulse.frag y night_dark.frag cargados.");
    } catch (e) {
        Log.err("[ShaderTest] Error al compilar shaders: " + e);
    }
});

Events.run(Trigger.draw, () => {
    if (!Vars.state.isGame()) return;

    const cx = Core.camera.position.x;
    const cy = Core.camera.position.y;

    // Reflejo de agua a la izquierda (u_mode = 1)
    drawPulseMode(1, Color.white, () => {
        Draw.rect(Core.atlas.white(), cx - 75, cy + 20, 80, 80);
    });

    // Sombra negra de 12 baldosas (96 unidades) a 45° abajo-izquierda, 25% transparente (0.75 alfa)
    const tileLen = 12;
    const shadowLength = tileLen * Vars.tilesize;
    const shadowWidth = 32;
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

    // Noche ultra oscura en su propio shader (shaders/night_dark.frag)
    if (isNightOrDark() && nightShader) {
        const viewW = Core.camera.width * Core.camera.zoom + 120;
        const viewH = Core.camera.height * Core.camera.zoom + 120;

        drawWithShader(nightShader, new Color(1, 1, 1, 1.0), () => {
            Draw.rect(Core.atlas.white(), cx, cy, viewW, viewH);
        });

        // Halo luminoso suave cerca de bloques que emiten luz
        const searchRadius = Math.max(viewW, viewH) * 0.65;
        Vars.indexer.eachBlock(null, cx, cy, searchRadius, tile => {
            if (!tile || !tile.block) return;
            const emits = tile.block.emitLight || (tile.block.lightRadius && tile.block.lightRadius > 0);
            if (!emits) return;

            const r = (tile.block.lightRadius || 60) * 1.4;
            const prevZ = Draw.z();
            Draw.z(Layer.light);
            Draw.color(new Color(1.0, 0.92, 0.72, 0.25));
            Fill.circle(tile.drawx(), tile.drawy(), r);
            Draw.color();
            Draw.z(prevZ);
        });
    }
});