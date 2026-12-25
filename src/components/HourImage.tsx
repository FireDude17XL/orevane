import { useEffect, useRef } from 'react'
import { shot, shotUrl, type ShotId } from '../data/images'
import { getHour, useHour } from '../lib/hour'
import { Picture } from './Picture'

const vertex = `#version 300 es
in vec2 p; out vec2 v;
void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`

// Reads the photograph's own tones as shallow relief, then moves one light
// across it. u_t runs from 0 (17:00) to 1 (18:00).
const fragment = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D u_img; uniform vec2 u_view, u_size; uniform vec2 u_focus; uniform float u_t;
float luma(vec3 c){ return dot(c, vec3(.2126,.7152,.0722)); }
float relief(vec2 uv){ return luma(textureLod(u_img, uv, 3.).rgb)*.65 + luma(textureLod(u_img, uv, 5.).rgb)*.35; }
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
void main(){
  float vr = u_view.x/u_view.y, ir = u_size.x/u_size.y;
  vec2 s = vr > ir ? vec2(1., ir/vr) : vec2(vr/ir, 1.);
  vec2 q = vec2(v.x, 1.-v.y);
  vec2 uv = q*s + (1.-s)*u_focus;
  vec3 c = texture(u_img, uv).rgb;
  float l = luma(c);
  vec2 e = 7./u_size;
  vec3 n = normalize(vec3((relief(uv-vec2(e.x,0.))-relief(uv+vec2(e.x,0.)))*3.2, (relief(uv-vec2(0.,e.y))-relief(uv+vec2(0.,e.y)))*3.2, 1.));
  vec3 sun = normalize(vec3(mix(-.25,-1.1,u_t), mix(-.9,.05,u_t), mix(1.,.42,u_t)));
  float d = max(dot(n, sun), 0.);

  // Before the hour: cool daylight, lifted shadows.
  vec3 day = mix(vec3(l), c, .72);
  day = pow(day, vec3(.72))*vec3(.98,1.03,1.08) + vec3(.035,.05,.075);
  // The hour itself: the photograph as made.
  vec3 blue = c*mix(.86,1.12,d);
  // After: only edges and highlights keep the light.
  float k = smoothstep(.12,.85,l*(.55+d*.7));
  vec3 dark = mix(vec3(.018,.034,.082), vec3(.50,.68,.88), k*k)*.92 + c*vec3(.12,.16,.24);

  vec3 col = mix(day, blue, smoothstep(0.,.45,u_t));
  col = mix(col, dark, smoothstep(.5,1.,u_t));

  // The shadow of the opposite wall climbs the frame as the sun goes down.
  float edge = (1.-q.y) + (q.x-.5)*.55;
  float climb = mix(-.45, 1.5, smoothstep(.02,.95,u_t));
  float shade = 1.-smoothstep(climb-.16, climb+.10, edge);
  col *= mix(vec3(1.), vec3(.50,.60,.78), shade*(1.-smoothstep(.75,1.,u_t)*.45));
  col += (hash(gl_FragCoord.xy)-.5)*.022;
  o = vec4(col, 1.);
}`

function start(canvas: HTMLCanvasElement, img: HTMLImageElement, focus: [number, number], onReady: () => void) {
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

type Props = { id: ShotId; alt: string; focus?: [number, number] }

/** A photograph relit by the hour. Without WebGL it is simply the photograph. */
export function HourImage({ id, alt, focus = [0.5, 0.5] }: Props) {
  const minute = useHour()
  const holder = useRef<HTMLDivElement>(null)
  const engine = useRef<ReturnType<typeof start>>(undefined)
  const [fx, fy] = focus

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
    img.src = shotUrl(id, shot(id).width)
    return () => {
      live = false
      engine.current?.stop()
      engine.current = undefined
      canvas.remove()
    }
  }, [id, fx, fy])

  useEffect(() => engine.current?.wake(), [minute])

  return (
    <div ref={holder} className="hour-image" style={{ '--focus': `${fx * 100}% ${fy * 100}%` } as React.CSSProperties}>
      <Picture id={id} alt={alt} sizes="100vw" eager />
    </div>
  )
}
