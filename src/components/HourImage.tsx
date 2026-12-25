import { useEffect, useRef } from 'react'
import { shot, shotUrl, type ShotId } from '../data/images'
import { getHour, useHour } from '../lib/hour'
import { TALL_SCREEN, useMedia } from '../lib/media'
import { Picture } from './Picture'

const vertex = `#version 300 es
in vec2 p; out vec2 v;
void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`

// u_t runs from 0 (17:00) to 1 (18:00). Light changes color and direction before it
// changes strength, and dark cloth is lifted at the end so its weave never disappears.
const fragment = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D u_img; uniform vec2 u_view, u_size, u_focus; uniform float u_t;
float luma(vec3 c){ return dot(c, vec3(.2126,.7152,.0722)); }
float soft(vec2 uv, float lod){ return luma(textureLod(u_img, uv, lod).rgb); }
// Coarse mip levels are blocky, so wide blurs average a ring of finer samples.
float wide(vec2 uv, float px){
  float sum = 0.;
  for (int i = 0; i < 16; i++) {
    float a = float(i)*2.39996, r = px*sqrt((float(i)+.5)/16.);
    sum += soft(uv + vec2(cos(a), sin(a))*r/u_size, 2.);
  }
  return sum/16.;
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
void main(){
  float vr = u_view.x/u_view.y, ir = u_size.x/u_size.y;
  vec2 s = vr > ir ? vec2(1., ir/vr) : vec2(vr/ir, 1.);
  vec2 q = vec2(v.x, 1.-v.y);
  vec2 uv = q*s + (1.-s)*u_focus;
  vec3 c = texture(u_img, uv).rgb;
  float l = luma(c), n = wide(uv, 4.), f = wide(uv, 30.);
  float cloth = 1.-smoothstep(.16,.34,soft(uv, 1.));
  float dx = 11./u_size.x;
  float west = wide(uv-vec2(dx,0.), 6.), east = wide(uv+vec2(dx,0.), 6.);

  // 17:00, cool daylight from high up.
  vec3 day = mix(vec3(l), c, .78);
  day = pow(day, vec3(.76))*vec3(.98,1.03,1.08) + vec3(.02,.03,.05);

  // 17:40, the blue hour: ambient, saturated, light coming from the left.
  float left = smoothstep(1.15,-.1, q.x);
  vec3 blue = (c*.72 + l*.28)*vec3(.60,.80,1.04)*(.8+.38*left) + vec3(.0,.012,.04);
  blue += cloth*pow(n,.6)*vec3(.03,.05,.09);

  // 18:00, after dark: one low cold light. Texture stays, edges beside the wall catch a rim.
  float beam = .62 + .42*exp(-pow((q.x-.62-(q.y-.4)*.25)/.42, 2.));
  float base = mix(pow(l,1.45)*.95, pow(l,.62)*.55 + clamp(l-n,-.025,.05)*1.2, cloth);
  vec3 hue = mix(vec3(1.), c/max(l,.02), .5);
  vec3 dark = max(base,0.)*min(hue, vec3(1.7))*vec3(.60,.79,1.06)*beam + vec3(.004,.012,.034);
  float rim = smoothstep(.03,.17,f-l)*cloth*(.35+.65*smoothstep(.02,.16,west-east));
  dark += rim*vec3(.17,.25,.33)*beam;

  vec3 col = mix(day, blue, smoothstep(.05,.62,u_t));
  col = mix(col, dark, smoothstep(.62,1.,u_t));

  // The shadow of the building opposite climbs the wall as the sun drops.
  float edge = (1.-q.y) + (q.x-.5)*.55;
  float climb = mix(-.45, 1.6, smoothstep(.0,.8,u_t));
  float shade = 1.-smoothstep(climb-.2, climb+.12, edge);
  float held = 1.-smoothstep(.5,.95,u_t);
  col *= mix(vec3(1.), vec3(.66,.74,.88), shade*held*(1.-cloth*.6));
  col += (hash(gl_FragCoord.xy)-.5)*.02;
  o = vec4(col, 1.);
}`

function start(canvas: HTMLCanvasElement, img: HTMLImageElement, focus: readonly [number, number], onReady: () => void) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })
  if (!gl) return
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const sh = gl.createShader(type)
    if (!sh) return
    gl.shaderSource(sh, source)
    gl.compileShader(sh)
    gl.attachShader(program, sh)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const u = (n: string) => gl.getUniformLocation(program, n)
  const uView = u('u_view'), uT = u('u_t')
  gl.uniform2f(u('u_size'), img.naturalWidth, img.naturalHeight)
  gl.uniform2f(u('u_focus'), ...focus)

  const still = matchMedia('(prefers-reduced-motion: reduce)')
  let shown = getHour() / 60
  let raf = 0
  const draw = () => {
    raf = 0
    const target = getHour() / 60
    shown = still.matches ? target : shown + (target - shown) * 0.14
    if (Math.abs(target - shown) < 0.001) shown = target
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(uView, canvas.width, canvas.height)
    gl.uniform1f(uT, shown)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (shown !== target) wake()
  }
  // Draws only while the light is changing; idle otherwise.
  const wake = () => {
    if (!raf) raf = requestAnimationFrame(draw)
  }
  const ro = new ResizeObserver(() => {
    const dpr = Math.min(devicePixelRatio, 1.75)
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr))
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr))
    draw()
  })
  ro.observe(canvas)
  onReady()
  return {
    wake,
    stop() {
      ro.disconnect()
      cancelAnimationFrame(raf)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

type View = { id: ShotId; focus: readonly [number, number] }
type Props = { wide: View; tall?: View; alt: string }

/** A photograph relit by the hour. Without WebGL it is simply the photograph. */
export function HourImage({ wide, tall, alt }: Props) {
  const minute = useHour()
  const holder = useRef<HTMLDivElement>(null)
  const engine = useRef<ReturnType<typeof start>>(undefined)
  const portrait = useMedia(TALL_SCREEN)
  const view = tall && portrait ? tall : wide
  const { id } = view
  const [fx, fy] = view.focus

  useEffect(() => {
    const el = holder.current
    if (!el) return
    // A fresh canvas per effect run: a lost context cannot be reused.
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    el.append(canvas)
    const img = new Image()
    let live = true
    img.onload = () => {
      if (live) engine.current = start(canvas, img, [fx, fy], () => canvas.classList.add('is-ready'))
    }
    img.src = shotUrl(id, portrait ? (shot(id).widths.find((w) => w >= 1400) ?? shot(id).width) : shot(id).width)
    return () => {
      live = false
      engine.current?.stop()
      engine.current = undefined
      canvas.remove()
    }
  }, [id, fx, fy, portrait])

  useEffect(() => engine.current?.wake(), [minute])

  return (
    <div ref={holder} className="hour-image" style={{ '--focus': `${fx * 100}% ${fy * 100}%` } as React.CSSProperties}>
      <Picture id={id} alt={alt} sizes="100vw" eager />
    </div>
  )
}
