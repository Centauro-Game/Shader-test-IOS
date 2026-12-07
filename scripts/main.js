let testShader = null;

function loadPulseShader() {
    const mod = Vars.mods.getMod("shader-test-ios");
    if (!mod) return;

    const fragFile = mod.root.child("shaders").child("pulse.frag");
    if (!fragFile.exists()) return;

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

    testShader = new Shader(defaultVert, fragFile.readString());
}

Events.on(ClientLoadEvent, () => {
    try {
        loadPulseShader();
        if (testShader) {
            Log.info("[ShaderTest] Shader cargado correctamente.");
        }
    } catch (e) {
        Log.err("[ShaderTest] Error al compilar shader: " + e);
    }
});

Events.run(Trigger.draw, () => {
    if (!testShader || !Vars.state.isGame()) return;

    Draw.shader(testShader);
    Draw.rect(Core.atlas.white(), Core.camera.position.x, Core.camera.position.y, 16, 16);
    Draw.shader();
});