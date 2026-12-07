#ifdef GL_ES
precision mediump float;
#endif

uniform sampler2D u_texture;
uniform float u_time;
varying vec4 v_color;
varying vec2 v_texCoords;

void main() {
    vec4 tex = texture2D(u_texture, v_texCoords);

    // Noche ultra oscura con apenas un respiro mínimo de azul profundo
    float flicker = 0.985 + 0.015 * sin(u_time * 1.5);
    vec3 ultraDarkNight = vec3(0.002, 0.003, 0.01) * flicker;
    float alpha = clamp(tex.a * v_color.a * 0.96, 0.0, 0.96);

    gl_FragColor = vec4(ultraDarkNight, alpha);
}