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

function bounds(pts: Point[]) {
	const xs = pts.map((p) => p.x)
	const ys = pts.map((p) => p.y)
	const x = Math.min(...xs)
	const y = Math.min(...ys)
	return { x, y, w: Math.max(1, Math.max(...xs) - x), h: Math.max(1, Math.max(...ys) - y) }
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

const cubicMid = (a: Point, b: Point, c: Point, d: Point): Point => ({
	x: (a.x + 3 * b.x + 3 * c.x + d.x) / 8,
	y: (a.y + 3 * b.y + 3 * c.y + d.y) / 8,
})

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
			// recognize() runs with rotation "upright", so the outline's bounding box is the shape's box.
			const { x, y, w, h } = bounds(shape.outline)
			return [{ id: createShapeId(), type: 'geo', x, y, props: { geo: GEO[shape.kind], w, h, ...style } }]
		}
		case 'arrow': {
			const { from, to } = shape
			const mid = cubicMid(from, shape.control1, shape.control2, to)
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
						arrowheadStart: shape.startHead ? 'arrow' : 'none',
						arrowheadEnd: shape.endHead ? 'arrow' : 'none',
					},
				},
			]
		}
		case 'line':
			return [line([shape.from, shape.to], style)]
		case 'curve':
			return [line([shape.from, cubicMid(shape.from, shape.control1, shape.control2, shape.to), shape.to], style, 'cubic')]
		case 'cross':
		case 'plus':
			return [line([shape.firstFrom, shape.firstTo], style), line([shape.secondFrom, shape.secondTo], style)]
		case 'check':
		case 'bracket':
		case 'zigzag':
		case 'scribble':
			return [line(shape.outline, style)]
	}
}
