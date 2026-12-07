#ifdef GL_ES
precision mediump float;
#endif

uniform sampler2D u_texture;
uniform float u_time;
varying vec4 v_color;
varying vec2 v_texCoords;

void main() {
    float flicker = 0.985 + 0.015 * sin(u_time * 1.5);
    vec3 ultraDarkNight = vec3(0.002, 0.003, 0.012) * flicker;
    float alpha = clamp(v_color.a * 0.88, 0.0, 0.88);

    gl_FragColor = vec4(ultraDarkNight, alpha);
}