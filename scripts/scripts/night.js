function isNightOrDark() {
    if (ShaderTestMod.forceNightTest) return true;
    if (!Vars.state || !Vars.state.isGame() || !Vars.state.rules) return false;

    var hasLighting = Boolean(Vars.state.rules.lighting);
    var ambientAlpha = (Vars.state.rules.ambientLight)
        ? Vars.state.rules.ambientLight.a
        : 0;

    return hasLighting || ambientAlpha > 0.25;
}

function drawLightHalos(cx, cy, viewW, viewH) {
    if (!Vars.indexer) return;
    var searchRadius = Math.max(viewW, viewH) * 0.65;

    Draw.color(ShaderTestMod.lightHaloColor);
    try {
        Vars.indexer.eachBlock(null, cx, cy, searchRadius, function(tile) {
            if (!tile || !tile.block) return;
            var emits = Boolean(
                tile.block.emitLight || (tile.block.lightRadius && tile.block.lightRadius > 0)
            );
            if (!emits) return;

            var r = (tile.block.lightRadius || 60) * 1.4;
            Draw.rect(Core.atlas.white(), tile.drawx(), tile.drawy(), r * 2, r * 2);
        });
    } finally {
        Draw.color();
    }
}

Events.run(Trigger.draw, function() {
    if (!Vars.state || !Vars.state.isGame() || !ShaderTestMod.nightShader) return;
    if (!isNightOrDark()) return;

    try {
        var cx = Core.camera.position.x;
        var cy = Core.camera.position.y;
        var viewW = Core.camera.width + 400;
        var viewH = Core.camera.height + 400;

        Draw.blend(Blending.normal);
        ShaderTestMod.drawWithShader(ShaderTestMod.nightShader, ShaderTestMod.nightOverlayColor, function() {
            Draw.rect(Core.atlas.white(), cx, cy, viewW, viewH);
        });
        drawLightHalos(cx, cy, viewW, viewH);
    } catch (e) {
        Log.err("[ShaderTest 0.1.3 BETA] Error en night.js: " + e);
    } finally {
        Draw.blend();
    }
});