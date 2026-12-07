#ifdef GL_ES
precision mediump float;
#endif

uniform sampler2D u_texture;
uniform float u_time;
varying vec2 v_texCoords;

void main() {
    vec4 baseColor = texture2D(u_texture, v_texCoords);
    float wave = 0.5 + 0.5 * sin(u_time * 4.0 + v_texCoords.x * 12.0);
    vec3 tint = mix(baseColor.rgb, vec3(0.15, 0.9, 1.0), wave * 0.35);
    gl_FragColor = vec4(tint, baseColor.a);
}