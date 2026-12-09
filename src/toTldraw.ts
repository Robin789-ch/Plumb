import type { Point, Shape } from '@desert-ant-labs/shapes'
import { createShapeId, getIndices, type TLDrawShapeProps, type TLShapePartial } from 'tldraw'

type Style = Pick<TLDrawShapeProps, 'color' | 'dash' | 'size' | 'fill'>

const GEO = {
	rectangle: 'rectangle',
	ellipse: 'ellipse',
	triangle: 'triangle',
	diamond: 'diamond',
	pentagon: 'pentagon',
	hexagon: 'hexagon',
	star: 'star',
	heart: 'heart',
	cloud: 'cloud',
} as const

/** The box of `pts` in a frame turned by `rotation`, as a tldraw shape places it: x, y is the box's
 *  top-left corner on the page, and the shape turns about that corner. */
function fit(pts: Point[], rotation: number) {
	const [c, s] = [Math.cos(rotation), Math.sin(rotation)]
	const local = pts.map((p) => ({ x: p.x * c + p.y * s, y: p.y * c - p.x * s }))
	const xs = local.map((p) => p.x)
	const ys = local.map((p) => p.y)
	const [lx, ly] = [Math.min(...xs), Math.min(...ys)]
	const w = Math.max(1, Math.max(...xs) - lx)
	const h = Math.max(1, Math.max(...ys) - ly)
	return { x: lx * c - ly * s, y: lx * s + ly * c, w, h, rotation }
}

/** The smallest turn equal to `angle` under a symmetry of `period`. */
const reduce = (angle: number, period: number) => angle - period * Math.round(angle / period)
const angleOf = (a: Point, b: Point) => Math.atan2(b.y - a.y, b.x - a.x)
const centroid = (pts: Point[]) => ({ x: pts.reduce((t, p) => t + p.x, 0) / pts.length, y: pts.reduce((t, p) => t + p.y, 0) / pts.length })
/** tldraw draws its diamond, pentagon and hexagon with a vertex straight up. */
// Averaged over every vertex (a circular mean under the n-fold symmetry), then snapped to 15° like Shapes' own "snapped".
function vertexUp(pts: Point[]) {
	const [c, n] = [centroid(pts), pts.length]
	const angles = pts.map((v) => n * (angleOf(c, v) + Math.PI / 2))
	const mean = Math.atan2(angles.reduce((t, a) => t + Math.sin(a), 0), angles.reduce((t, a) => t + Math.cos(a), 0)) / n
	return reduce(Math.round(mean / (Math.PI / 12)) * (Math.PI / 12), (2 * Math.PI) / n)
}

/** tldraw's box for a regular n-gon (a vertex up, radius `r`) centered on `center` and turned by `rotation`.
 *  tldraw stretches polygon and star points to fill their box, so a box of these proportions draws them regular. */
function regular(center: Point, r: number, n: number, rotation: number) {
	const pts = Array.from({ length: n }, (_, i) => -Math.PI / 2 + (i * 2 * Math.PI) / n).map((t) => ({ x: r * Math.cos(t), y: r * Math.sin(t) }))
	const [lx, ly] = [Math.min(...pts.map((p) => p.x)), Math.min(...pts.map((p) => p.y))]
	const [c, s] = [Math.cos(rotation), Math.sin(rotation)]
	const w = Math.max(...pts.map((p) => p.x)) - lx
	const h = Math.max(...pts.map((p) => p.y)) - ly
	return { x: center.x + lx * c - ly * s, y: center.y + lx * s + ly * c, w, h, rotation }
}
const meanRadius = (pts: Point[], c: Point) => pts.reduce((t, p) => t + Math.hypot(p.x - c.x, p.y - c.y), 0) / pts.length

/** The turn that lines a recognized shape up with tldraw's upright version of it. */
function orientation(shape: Extract<Shape, { kind: keyof typeof GEO }>): number {
	switch (shape.kind) {
		case 'rectangle':
			return reduce(angleOf(shape.corners[0], shape.corners[1]), Math.PI / 2)
		case 'ellipse':
			return reduce(shape.rotation, Math.PI / 2)
		case 'star':
			return reduce(shape.rotation, (2 * Math.PI) / shape.pointCount)
		case 'diamond':
		case 'pentagon':
		case 'hexagon':
			return vertexUp(shape.vertices)
		case 'triangle': {
			// tldraw's triangle points up: aim at the vertex whose two sides are closest in length.
			const v = shape.vertices
			const len = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y)
			const lopsided = (i: number) => Math.abs(len(v[i], v[(i + 1) % 3]) - len(v[i], v[(i + 2) % 3]))
			const apex = [0, 1, 2].reduce((best, i) => (lopsided(i) < lopsided(best) ? i : best))
			return reduce(angleOf(centroid(v), v[apex]) + Math.PI / 2, 2 * Math.PI)
		}
		case 'heart':
		case 'cloud':
			return 0
	}
}

function line(pts: Point[], { color, dash, size }: Style, spline: 'line' | 'cubic' = 'line'): TLShapePartial {
	const [o] = pts
	const ids = getIndices(pts.length)
	return {
		id: createShapeId(),
		type: 'line',
		x: o.x,
		y: o.y,
		props: {
			color,
			dash,
			size,
			spline,
			points: Object.fromEntries(
				pts.map((p, i) => [ids[i], { id: ids[i], index: ids[i], x: p.x - o.x, y: p.y - o.y }])
			),
		},
	}
}

type Cubic = { from: Point; control1: Point; control2: Point; to: Point }

const lerp = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
const at = ({ from, control1, control2, to }: Cubic, t: number): Point => {
	const [a, b, c] = [lerp(from, control1, t), lerp(control1, control2, t), lerp(control2, to, t)]
	return lerp(lerp(a, b, t), lerp(b, c, t), t)
}
/** Four points on the Bezier: a cubic spline through them holds a C or an S, each point a drag handle. */
const throughPoints = (c: Cubic) => [0, 1 / 3, 2 / 3, 1].map((t) => at(c, t))
/** Which side of the chord a control point sits on, in units of chord length. */
const side = ({ from, to }: Cubic, p: Point) =>
	((to.x - from.x) * (p.y - from.y) - (to.y - from.y) * (p.x - from.x)) / ((to.x - from.x) ** 2 + (to.y - from.y) ** 2 || 1)
/** Controls on opposite sides of the chord, each clearly off it: the curve bends both ways. */
const isS = (c: Cubic) => side(c, c.control1) * side(c, c.control2) < -(0.05 ** 2)

const ROUND = 0.85 // semiMinor / semiMajor above this snaps to a circle (eccentricity under ~0.53)

/** Model output (page coordinates) → native tldraw shapes carrying the stroke's style. */
export function toTldraw(shape: Shape, style: Style): TLShapePartial[] {
	switch (shape.kind) {
		case 'rectangle':
		case 'ellipse':
		case 'triangle':
		case 'diamond':
		case 'pentagon':
		case 'hexagon':
		case 'star':
		case 'heart':
		case 'cloud': {
			if (shape.kind === 'ellipse' && shape.semiMinor / shape.semiMajor > ROUND) {
				const d = shape.semiMajor + shape.semiMinor
				const [x, y] = [shape.center.x - d / 2, shape.center.y - d / 2]
				return [{ id: createShapeId(), type: 'geo', x, y, props: { geo: 'ellipse', w: d, h: d, ...style } }]
			}
			// Stars, pentagons and hexagons come out regular; the user can stretch them afterwards.
			const { x, y, w, h, rotation } =
				shape.kind === 'star'
					? regular(shape.center, shape.outerRadius, 5, orientation(shape)) // tldraw's star always has five points
					: shape.kind === 'pentagon' || shape.kind === 'hexagon'
						? regular(centroid(shape.vertices), meanRadius(shape.vertices, centroid(shape.vertices)), shape.vertices.length, orientation(shape))
						: fit(shape.outline, orientation(shape))
			return [{ id: createShapeId(), type: 'geo', x, y, rotation, props: { geo: GEO[shape.kind], w, h, ...style } }]
		}
		case 'arrow': {
			const { from, to } = shape
			const heads = { arrowheadStart: shape.startHead ? 'arrow' : 'none', arrowheadEnd: shape.endHead ? 'arrow' : 'none' } as const
			if (isS(shape)) {
				const shaft = line(throughPoints(shape), style, 'cubic')
				return [{ ...shaft, type: 'spline-arrow', props: { ...shaft.props, ...heads } }]
			}
			// One-way bends stay tldraw's own arrow, which can bind to shapes.
			const mid = at(shape, 0.5)
			const len = Math.hypot(to.x - from.x, to.y - from.y) || 1
			// tldraw bend: signed distance of the arc's middle from the chord's middle (sign checked in the browser).
			const bend = ((mid.y - (from.y + to.y) / 2) * (to.x - from.x) - (mid.x - (from.x + to.x) / 2) * (to.y - from.y)) / len
			return [
				{
					id: createShapeId(),
					type: 'arrow',
					x: from.x,
					y: from.y,
					props: {
						...style,
						start: { x: 0, y: 0 },
						end: { x: to.x - from.x, y: to.y - from.y },
						bend,
						...heads,
					},
				},
			]
		}
		case 'line':
			return [line([shape.from, shape.to], style)]
		case 'curve':
			return [line(throughPoints(shape), style, 'cubic')]
		case 'cross':
		case 'plus':
			return [line([shape.firstFrom, shape.firstTo], style), line([shape.secondFrom, shape.secondTo], style)]
		case 'zigzag': {
			const { x, y, w, h, rotation } = fit(shape.outline, angleOf(shape.from, shape.to))
			const { color, dash, size } = style
			// A negative amplitude starts on the right of travel, which is the bottom of the box.
			const props = { w, h, runs: Math.max(1, Math.round(2 * shape.teeth)), startsBottom: shape.amplitude < 0, color, dash, size }
			return [{ id: createShapeId(), type: 'zigzag', x, y, rotation, props }]
		}
		case 'bracket':
			return [line(shape.outline, style)]
		case 'check': // left out of the kinds App asks for
		case 'scribble':
			return []
	}
}
