import {
	BaseBoxShapeUtil,
	createShapePropsMigrationSequence,
	DefaultColorStyle,
	DefaultDashStyle,
	DefaultSizeStyle,
	getColorValue,
	Polyline2d,
	SVGContainer,
	T,
	Vec,
	type RecordProps,
	type TLDefaultColorStyle,
	type TLDefaultDashStyle,
	type TLDefaultSizeStyle,
	type TLShape,
} from 'tldraw'

declare module 'tldraw' {
	interface TLGlobalShapePropsMap {
		zigzag: {
			w: number
			h: number
			/** Straight runs from one end to the other. */
			runs: number
			startsBottom: boolean
			color: TLDefaultColorStyle
			dash: TLDefaultDashStyle
			size: TLDefaultSizeStyle
		}
	}
}
type TLZigzagShape = TLShape<'zigzag'>

const STROKE = { s: 2, m: 3.5, l: 5, xl: 10 }
const DASH = { draw: undefined, solid: undefined, none: undefined, dashed: '4 4', dotted: '0 4' } as const

/** A zigzag that fills its box: stretching the box stretches every tooth with it. */
export class ZigzagUtil extends BaseBoxShapeUtil<TLZigzagShape> {
	static override type = 'zigzag' as const
	static override migrations = createShapePropsMigrationSequence({ sequence: [] })
	static override props: RecordProps<TLZigzagShape> = {
		w: T.nonZeroNumber,
		h: T.nonZeroNumber,
		runs: T.positiveInteger,
		startsBottom: T.boolean,
		color: DefaultColorStyle,
		dash: DefaultDashStyle,
		size: DefaultSizeStyle,
	}

	getDefaultProps(): TLZigzagShape['props'] {
		return { w: 200, h: 40, runs: 6, startsBottom: true, color: 'black', dash: 'draw', size: 'm' }
	}

	private points({ props: { w, h, runs, startsBottom } }: TLZigzagShape) {
		return Array.from({ length: runs + 1 }, (_, i) => new Vec((i / runs) * w, i % 2 === 0 === startsBottom ? h : 0))
	}

	getGeometry(shape: TLZigzagShape) {
		return new Polyline2d({ points: this.points(shape) })
	}

	private svg(shape: TLZigzagShape, colorMode: 'light' | 'dark') {
		const stroke = getColorValue(this.editor.getCurrentTheme().colors[colorMode], shape.props.color, 'solid')
		const width = STROKE[shape.props.size]
		const d = this.points(shape).map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ')
		// shortcut: "draw" and "none" render as a clean solid stroke, not tldraw's hand-drawn wobble.
		return (
			<path d={d} fill="none" stroke={stroke} strokeWidth={width} strokeDasharray={DASH[shape.props.dash]} strokeLinecap="round" strokeLinejoin="round" />
		)
	}

	component(shape: TLZigzagShape) {
		return <SVGContainer>{this.svg(shape, this.editor.getColorMode())}</SVGContainer>
	}

	getIndicatorPath(shape: TLZigzagShape) {
		return new Path2D(this.points(shape).map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' '))
	}

	override toSvg(shape: TLZigzagShape, ctx: { colorMode: 'light' | 'dark' }) {
		return this.svg(shape, ctx.colorMode)
	}
}
