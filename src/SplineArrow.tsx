import {
	ArrowShapeArrowheadEndStyle,
	ArrowShapeArrowheadStartStyle,
	createShapePropsMigrationSequence,
	getColorValue,
	LineShapeUtil,
	lineShapeProps,
	Vec,
	type TLArrowShapeArrowheadStyle,
	type TLLineShape,
	type TLLineShapeProps,
	type TLShape,
} from 'tldraw'

declare module 'tldraw' {
	interface TLGlobalShapePropsMap {
		'spline-arrow': TLLineShapeProps & { arrowheadStart: TLArrowShapeArrowheadStyle; arrowheadEnd: TLArrowShapeArrowheadStyle }
	}
}
export type TLSplineArrowShape = TLShape<'spline-arrow'>

const STROKE = { s: 2, m: 3.5, l: 5, xl: 10 }

/**
 * An arrow whose shaft is tldraw's cubic-spline line, so it can bend both ways (an S) and every
 * through-point is a native drag handle. tldraw's own arrow only bends as one arc.
 */
// tldraw's LineShapeUtil is typed for 'line'; its handle, geometry and spline code only read props.points.
export class SplineArrowUtil extends (LineShapeUtil as unknown as typeof LineShapeUtil & { new (...a: never[]): LineShapeUtil }) {
	static override type = 'spline-arrow' as 'line'
	static override migrations = createShapePropsMigrationSequence({ sequence: [] })
	static override props = { ...lineShapeProps, arrowheadStart: ArrowShapeArrowheadStartStyle, arrowheadEnd: ArrowShapeArrowheadEndStyle }

	override getDefaultProps() {
		return { ...super.getDefaultProps(), spline: 'cubic', arrowheadStart: 'none', arrowheadEnd: 'arrow' } as TLLineShape['props']
	}

	override component(shape: TLLineShape) {
		return (
			<>
				{super.component(shape)}
				<svg className="tl-svg-container">{this.heads(shape)}</svg>
			</>
		)
	}

	override toSvg(shape: TLLineShape, ctx: Parameters<LineShapeUtil['toSvg']>[1]) {
		return (
			<g>
				{super.toSvg(shape, ctx)}
				{this.heads(shape)}
			</g>
		)
	}

	// shortcut: every head style other than "none" draws as an open arrowhead; add the other styles if anyone picks them.
	private heads(line: TLLineShape) {
		const shape = line as unknown as TLSplineArrowShape
		const pts = this.getGeometry(line).vertices
		if (pts.length < 2) return null
		const width = STROKE[shape.props.size] * shape.props.scale
		const len = Math.max(10, width * 4)
		const head = (tipAt: number, step: number) => {
			const tip = pts[tipAt]
			// Aim along the shaft over roughly one head length, not just the last tiny segment.
			let i = tipAt
			while (i + step >= 0 && i + step < pts.length && Vec.Dist(pts[i], tip) < len) i += step
			const dir = Vec.Sub(tip, pts[i]).uni()
			const a = Vec.Sub(tip, Vec.Rot(dir, Math.PI / 6).mul(len))
			const b = Vec.Sub(tip, Vec.Rot(dir, -Math.PI / 6).mul(len))
			return `M${a.x},${a.y} L${tip.x},${tip.y} L${b.x},${b.y}`
		}
		const d = [shape.props.arrowheadEnd !== 'none' && head(pts.length - 1, -1), shape.props.arrowheadStart !== 'none' && head(0, 1)]
			.filter(Boolean)
			.join(' ')
		const theme = this.editor.getCurrentTheme()
		const stroke = getColorValue(theme.colors[this.editor.getColorMode()], shape.props.color, 'solid')
		return <path d={d} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
	}
}
