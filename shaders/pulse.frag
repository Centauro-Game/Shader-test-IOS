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
        // Modo 0: Sombra oscura con borde suave
        float mask = smoothstep(0.05, 0.85, tex.a);
        vec3 darkShadow = vec3(0.01, 0.015, 0.03);
        float alpha = mask * v_color.a * 0.85;
        gl_FragColor = vec4(darkShadow, alpha);
    } else {
        // Modo 1: Reflejo de agua animado
        vec2 uv = v_texCoords;
        uv.x += sin(uv.y * 28.0 + u_time * 2.6) * 0.012;
        uv.y += cos(uv.x * 24.0 - u_time * 2.1) * 0.012;

        vec4 base = texture2D(u_texture, uv) * v_color;
        float waveA = 0.5 + 0.5 * sin(uv.x * 36.0 + uv.y * 22.0 + u_time * 3.5);
        float waveB = 0.5 + 0.5 * cos(uv.x * 20.0 - uv.y * 34.0 - u_time * 2.8);
        float shimmer = pow(waveA * waveB, 3.0);

        vec3 waterTint = vec3(0.45, 0.85, 1.0);
        vec3 finalRgb = mix(base.rgb, waterTint, shimmer * 0.45);
        gl_FragColor = vec4(finalRgb, base.a);
    }
}