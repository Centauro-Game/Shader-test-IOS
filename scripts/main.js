var ShaderTestMod = {
    pulseShader: null,
    nightShader: null,
    forceNightTest: true,
    nightOverlayColor: new Color(1, 1, 1, 1),
    lightHaloColor: new Color(1.0, 0.92, 0.72, 0.28),
    defaultVert: [
        "attribute vec4 a_position;",
        "attribute vec4 a_color;",
        "attribute vec2 a_texCoord0;",
        "uniform mat4 u_projTrans;",
        "varying vec4 v_color;",
        "varying vec2 v_texCoords;",
        "void main() {",
        "    v_color = a_color;",
        "    v_texCoords = a_texCoord0;",
        "    gl_Position = u_projTrans * a_position;",
        "}"
    ].join("\n"),

    compileFrag: function(mod, fileName) {
        if (!mod || !mod.root) return null;
        var shadersDir = mod.root.child("shaders");
        if (!shadersDir || !shadersDir.exists()) {
            Log.warn("[ShaderTest 0.1.3 BETA] No existe la carpeta shaders/");
            return null;
        }
        var f = shadersDir.child(fileName);
        if (!f || !f.exists()) {
            Log.warn("[ShaderTest 0.1.3 BETA] Falta archivo: shaders/" + fileName);
            return null;
        }
        var source = f.readString();
        if (!source || String(source).length === 0) {
            Log.warn("[ShaderTest 0.1.3 BETA] Archivo vacio: shaders/" + fileName);
            return null;
        }
        return new Shader(this.defaultVert, source);
    },

    findMod: function() {
        var found = Vars.mods.getMod("shader-test-ios");
        if (found) return found;

        var list = Vars.mods.list();
        if (!list) return null;

        for (var i = 0; i < list.size; i++) {
            var m = list.get(i);
            if (!m) continue;

            var internalName = m.name ? String(m.name).toLowerCase() : "";
            var metaName = (m.meta && m.meta.name) ? String(m.meta.name).toLowerCase() : "";
            var displayName = (m.meta && m.meta.displayName) ? String(m.meta.displayName).toLowerCase() : "";

            if (
                internalName.indexOf("shader") !== -1 ||
                metaName.indexOf("shader") !== -1 ||
                displayName.indexOf("shader") !== -1
            ) {
                return m;
            }
        }
        return null;
    },

    loadShaders: function() {
        var mod = this.findMod();
        if (!mod) {
            Log.warn("[ShaderTest 0.1.3 BETA] No se encontro el mod de shaders.");
            return;
        }

        Log.info("[ShaderTest 0.1.3 BETA] Mod cargado: " + mod.name);
        this.pulseShader = this.compileFrag(mod, "pulse.frag");
        this.nightShader = this.compileFrag(mod, "night_dark.frag");

        Log.info(
            "[ShaderTest 0.1.3 BETA] pulseShader=" + (this.pulseShader != null) +
            ", nightShader=" + (this.nightShader != null)
        );
    },

    drawWithShader: function(shader, color, fn) {
        if (!shader) {
            fn();
            return;
        }
        if (color) Draw.color(color);
        Draw.shader(shader);
        shader.bind();
        shader.setUniformf("u_time", Time.time / 60.0);
        try {
            fn();
        } finally {
            Draw.shader();
            Draw.color();
        }
    },

    drawPulseMode: function(mode, color, fn) {
        var shader = this.pulseShader;
        if (!shader) {
            fn();
            return;
        }
        if (color) Draw.color(color);
        Draw.shader(shader);
        shader.bind();
        shader.setUniformf("u_time", Time.time / 60.0);
        shader.setUniformi("u_mode", mode);
        try {
            fn();
        } finally {
            Draw.shader();
            Draw.color();
        }
    }
};

Events.on(ClientLoadEvent, function() {
    try {
        ShaderTestMod.loadShaders();
    } catch (e) {
        Log.err("[ShaderTest 0.1.3 BETA] Error en ClientLoadEvent: " + e);
    }
});