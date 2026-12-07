let testShader = null;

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

function loadShader() {
    const mod = Vars.mods.getMod("shader-test-ios");
    if (!mod) return;

    const fragFile = mod.root.child("shaders").child("pulse.frag");
    if (!fragFile.exists()) return;

    testShader = new Shader(defaultVert, fragFile.readString());
}

function drawWithMode(mode, color, fn) {
    if (!testShader) {
        fn();
        return;
    }
    const prevColor = Draw.getColor().cpy();
    if (color) Draw.color(color);
    Draw.shader(testShader);
    testShader.bind();
    testShader.setUniformi("u_mode", mode);
    try {
        fn();
    } finally {
        Draw.shader();
        Draw.color(prevColor);
    }
}

Events.on(ClientLoadEvent, () => {
    try {
        loadShader();
        Log.info("[ShaderTest] Shader multi-modo cargado.");
    } catch (e) {
        Log.err("[ShaderTest] Error al compilar shader: " + e);
    }
});

Events.run(Trigger.draw, () => {
    if (!testShader || !Vars.state.isGame()) return;

    const cx = Core.camera.position.x;
    const cy = Core.camera.position.y;

    // Reflejo de agua a la izquierda (u_mode = 1)
    drawWithMode(1, Color.white, () => {
        Draw.rect(Core.atlas.white(), cx - 32, cy, 32, 32);
    });

    // Sombra oscura a la derecha (u_mode = 0)
    drawWithMode(0, Color.white, () => {
        Draw.rect(Core.atlas.white(), cx + 32, cy, 32, 32);
    });
});