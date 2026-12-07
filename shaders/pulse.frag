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
        // Modo 0: Sombra negra, larga a 45° (abajo-izquierda) con 25% de transparencia (0.75 alfa)
        vec2 diagDir = normalize(vec2(-0.7071, -0.7071));

        float alongRay = dot(v_texCoords - vec2(1.0, 1.0), diagDir) / 1.4142;
        alongRay = clamp(alongRay, 0.0, 1.0);

        float lengthFade = 1.0 - smoothstep(0.15, 1.0, alongRay);
        float stripe = 0.85 + 0.15 * sin((v_texCoords.x - v_texCoords.y) * 10.0);

        float mask = smoothstep(0.02, 0.9, tex.a) * lengthFade * stripe;
        vec3 pureBlack = vec3(0.0, 0.0, 0.0);

        // 25% de transparencia = 75% de opacidad (0.75)
        float alpha = clamp(mask * v_color.a * 0.75, 0.0, 0.75);

        gl_FragColor = vec4(pureBlack, alpha);
    } else {
        // Modo 1: Agua con destellos moderados y naturales
        vec2 uv = v_texCoords;
        uv.x += sin(uv.y * 24.0 + u_time * 2.4) * 0.014;
        uv.y += cos(uv.x * 22.0 - u_time * 2.0) * 0.014;

        vec4 base = texture2D(u_texture, uv) * v_color;
        float waveA = 0.5 + 0.5 * sin(uv.x * 34.0 + uv.y * 20.0 + u_time * 3.2);
        float waveB = 0.5 + 0.5 * cos(uv.x * 22.0 - uv.y * 32.0 - u_time * 2.6);

        float glint = pow(clamp(waveA * waveB, 0.0, 1.0), 4.5);

        vec3 waterTone = vec3(0.18, 0.62, 0.92);
        vec3 softGlintColor = vec3(0.78, 0.95, 1.0);

        vec3 finalRgb = mix(base.rgb, waterTone, 0.42);
        finalRgb = mix(finalRgb, softGlintColor, glint * 0.35);
        gl_FragColor = vec4(finalRgb, base.a);
    }
}