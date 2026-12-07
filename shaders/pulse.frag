#ifdef GL_ES
precision mediump float;
#endif

uniform sampler2D u_texture;
uniform float u_time;
uniform int u_mode;
varying vec4 v_color;
varying vec2 v_texCoords;

void main() {
    vec4 tex = texture2D(u_texture, v_texCoords);

    if (u_mode == 0) {
        // Modo 0: Sombra negra a 45° (abajo-izquierda) con 25% de transparencia (0.75 alfa)
        float diagWave = 0.85 + 0.15 * sin((gl_FragCoord.x + gl_FragCoord.y) * 0.08);
        float grad = clamp(1.0 - mod(gl_FragCoord.x * 0.01 + gl_FragCoord.y * 0.01, 1.0), 0.25, 1.0);
        vec3 pureBlack = vec3(0.0, 0.0, 0.0);
        float alpha = clamp(v_color.a * 0.75 * grad * diagWave, 0.0, 0.75);
        gl_FragColor = vec4(pureBlack, alpha);
    } else {
        // Modo 1: Agua con ondas animadas y destellos moderados
        vec2 p = gl_FragCoord.xy * 0.04;
        float waveX = sin(p.y * 2.2 + u_time * 2.4) * 0.15;
        float waveY = cos(p.x * 2.0 - u_time * 2.0) * 0.15;

        float waveA = 0.5 + 0.5 * sin((p.x + waveX) * 3.1 + p.y * 2.0 + u_time * 3.2);
        float waveB = 0.5 + 0.5 * cos(p.x * 2.1 - (p.y + waveY) * 2.9 - u_time * 2.6);
        float glint = pow(clamp(waveA * waveB, 0.0, 1.0), 4.5);

        vec3 baseRgb = mix(vec3(0.10, 0.35, 0.65), tex.rgb, 0.25);
        vec3 waterTone = vec3(0.18, 0.62, 0.92);
        vec3 softGlintColor = vec3(0.78, 0.95, 1.0);

        vec3 finalRgb = mix(baseRgb, waterTone, 0.45);
        finalRgb = mix(finalRgb, softGlintColor, glint * 0.35);
        gl_FragColor = vec4(finalRgb, clamp(v_color.a * 0.85, 0.0, 0.85));
    }
}