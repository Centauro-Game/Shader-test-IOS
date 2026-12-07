Events.run(Trigger.draw, function() {
    if (!Vars.state || !Vars.state.isGame() || !ShaderTestMod.pulseShader) return;

    try {
        var cx = Core.camera.position.x;
        var cy = Core.camera.position.y;

        // 1. Reflejo de agua a la izquierda (u_mode = 1)
        ShaderTestMod.drawPulseMode(1, Color.white, function() {
            Draw.rect(Core.atlas.white(), cx - 80, cy + 20, 96, 96);
        });

        // 2. Sombra negra de 12 baldosas (96 unidades) a 45° abajo-izquierda, 25% transparente (0.75 alfa)
        var shadowLength = 12 * Vars.tilesize;
        var shadowWidth = 36;
        var step45 = shadowLength * 0.35;

        ShaderTestMod.drawPulseMode(0, Color.white, function() {
            Draw.rect(
                Core.atlas.white(),
                cx + 45 - step45,
                cy - step45,
                shadowLength,
                shadowWidth,
                -135
            );
        });
    } catch (e) {
        Log.err("[ShaderTest 0.1.3 BETA] Error en effects.js: " + e);
    }
});