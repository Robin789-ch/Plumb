import { Shapes, type ShapeKind } from '@desert-ant-labs/shapes'
import { useState } from 'react'
import { Tldraw, type Editor, type TLDrawShape, type TLShapeId } from 'tldraw'
import 'tldraw/tldraw.css'
import { toTldraw } from './toTldraw'

const PAUSE_MS = 500 // strokes finished within this pause are recognized together (a plus, a box drawn side by side)
// Scribble is the model's erase gesture; leave it out so scribbles stay ink.
const KINDS: ShapeKind[] = ['line', 'curve', 'arrow', 'rectangle', 'ellipse', 'triangle', 'diamond', 'pentagon', 'hexagon', 'star', 'heart', 'cloud', 'check', 'cross', 'plus', 'bracket', 'zigzag']
const MIN_SCREEN_PX = 16
const ENABLED_KEY = 'drawshapes:detect'

const shapesReady = Shapes.load()
let enabled = localStorage.getItem(ENABLED_KEY) !== 'off'

function pagePoints(editor: Editor, shape: TLDrawShape) {
	const t = editor.getShapePageTransform(shape)
	return editor.getShapeGeometry(shape).vertices.map((v) => t.applyToPoint(v))
}

async function recognize(editor: Editor, ids: TLShapeId[]) {
	const strokes = ids
		.map((id) => editor.getShape<TLDrawShape>(id))
		.filter((s) => s !== undefined)
		.filter((s) => {
			// Dots and tiny ticks stay ink; the model reads them as little ellipses.
			const b = editor.getShapePageBounds(s)
			return !!b && Math.max(b.w, b.h) * editor.getZoomLevel() >= MIN_SCREEN_PX
		})
	if (!strokes.length) return
	const model = await shapesReady
	const opts = { rotation: 'upright', kinds: KINDS } as const
	// Try the strokes together first, then each one on its own.
	const groups = strokes.length > 1 ? [strokes, ...strokes.map((s) => [s])] : [strokes]
	for (const group of groups) {
		const result = await model.recognize(group.map((s) => ({ points: pagePoints(editor, s) })), opts)
		if (!result) continue
		// The user may have erased or changed a stroke while the model ran.
		if (group.some((s) => editor.getShape(s.id) !== s)) return
		const { color, dash, size, fill } = group[0].props
		const partials = toTldraw(result, { color, dash, size, fill })
		editor.markHistoryStoppingPoint('shape detection') // one undo brings the ink back
		editor.run(() => {
			editor.deleteShapes(group.map((s) => s.id))
			editor.createShapes(partials)
		})
		if (group.length > 1) return
	}
}

function attachDetection(editor: Editor) {
	let pending: TLShapeId[] = []
	let timer: ReturnType<typeof setTimeout> | undefined
	const flush = () => {
		if (editor.isIn('draw.drawing')) return // the next pen-up reschedules
		const ids = pending
		pending = []
		recognize(editor, ids).catch(console.error)
	}
	return editor.sideEffects.registerAfterChangeHandler('shape', (prev, next, source) => {
		if (!enabled || source !== 'user' || next.type !== 'draw' || prev.type !== 'draw') return
		if ((prev as TLDrawShape).props.isComplete || !(next as TLDrawShape).props.isComplete) return
		pending.push(next.id)
		clearTimeout(timer)
		timer = setTimeout(flush, PAUSE_MS)
	})
}

function DetectToggle() {
	const [on, setOn] = useState(enabled)
	return (
		<label className="detect-toggle">
			<input
				type="checkbox"
				checked={on}
				onChange={(e) => {
					enabled = e.target.checked
					localStorage.setItem(ENABLED_KEY, enabled ? 'on' : 'off')
					setOn(enabled)
				}}
			/>
			Shape detection
		</label>
	)
}

export default function App() {
	return (
		<div style={{ position: 'fixed', inset: 0 }}>
			<Tldraw persistenceKey="drawshapes" onMount={attachDetection} components={{ SharePanel: DetectToggle }} />
		</div>
	)
}
