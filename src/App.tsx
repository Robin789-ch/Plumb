import { DesertAnt, Shapes, type ShapeKind } from '@desert-ant-labs/shapes'
import { useEffect, useState } from 'react'
import { Tldraw, useValue, type Editor, type TLDrawShape, type TLShapeId } from 'tldraw'
import 'tldraw/tldraw.css'
import { RotateHandleOverlay } from './RotateHandle'
import { BoardsButton, Sidebar, sidebarOpen, toggleSidebar } from './Sidebar'
import { SplineArrowUtil } from './SplineArrow'
import { ZigzagUtil } from './Zigzag'
import { toTldraw } from './toTldraw'

const shapeUtils = [SplineArrowUtil, ZigzagUtil]
const overlayUtils = [RotateHandleOverlay]
const components = { SharePanel: DetectToggle, PageMenu: BoardsButton }

// Scribble is the model's erase gesture, so scribbles stay ink; checks are left out by choice.
const KINDS: ShapeKind[] = ['line', 'curve', 'arrow', 'rectangle', 'ellipse', 'triangle', 'diamond', 'pentagon', 'hexagon', 'star', 'heart', 'cloud', 'cross', 'plus', 'bracket', 'zigzag']
const MIN_SCREEN_PX = 16
const ENABLED_KEY = 'drawshapes:detect'

// Production builds set the keys at build time (see README, "Release"); development needs none.
const DESERT_ANT_API_KEY: string | undefined = import.meta.env.VITE_DESERT_ANT_API_KEY
const TLDRAW_LICENSE_KEY: string | undefined = import.meta.env.VITE_TLDRAW_LICENSE_KEY
if (DESERT_ANT_API_KEY) DesertAnt.configure({ apiKey: DESERT_ANT_API_KEY })
const shapesReady = Shapes.load()
let enabled = localStorage.getItem(ENABLED_KEY) !== 'off'

async function recognize(editor: Editor, id: TLShapeId) {
	const stroke = editor.getShape<TLDrawShape>(id)
	const bounds = stroke && editor.getShapePageBounds(stroke)
	// Dots and tiny ticks stay ink; the model reads them as little ellipses.
	if (!stroke || !bounds || Math.max(bounds.w, bounds.h) * editor.getZoomLevel() < MIN_SCREEN_PX) return
	const t = editor.getShapePageTransform(stroke)
	const points = editor.getShapeGeometry(stroke).vertices.map((v) => t.applyToPoint(v))
	const model = await shapesReady
	const result = await model.recognize(points, { rotation: 'snapped', kinds: KINDS })
	// The user may have erased or changed the stroke while the model ran.
	if (!result || editor.getShape(id) !== stroke) return
	const { color, dash, size, fill } = stroke.props
	editor.markHistoryStoppingPoint('shape detection') // one undo brings the ink back
	editor.run(() => {
		editor.deleteShape(id)
		const partials = toTldraw(result, { color, dash, size, fill })
		editor.createShapes(partials)
		if (partials.length > 1) editor.groupShapes(partials.map((p) => p.id)) // a plus or cross moves as one
	})
}

function attachDetection(editor: Editor) {
	return editor.sideEffects.registerAfterChangeHandler('shape', (prev, next, source) => {
		if (!enabled || source !== 'user' || next.type !== 'draw' || prev.type !== 'draw') return
		if ((prev as TLDrawShape).props.isComplete || !(next as TLDrawShape).props.isComplete) return
		recognize(editor, next.id).catch(console.error)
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
	const [editor, setEditor] = useState<Editor | null>(null)
	const open = useValue(sidebarOpen)
	useEffect(() => {
		// Ctrl+\ toggles the sidebar, as in Notion.
		const onKey = (e: KeyboardEvent) => e.key === '\\' &&(e.ctrlKey || e.metaKey) && toggleSidebar()
		window.addEventListener('keydown', onKey)
		return () => window.removeEventListener('keydown', onKey)
	}, [])
	return (
		<div className="app">
			{editor && open && <Sidebar editor={editor} />}
			<div className="canvas">
				<Tldraw
					// Storage names keep the app's old name so boards saved before the rename still load.
					persistenceKey="drawshapes"
					licenseKey={TLDRAW_LICENSE_KEY}
					shapeUtils={shapeUtils}
					overlayUtils={overlayUtils}
					components={components}
					onMount={(e) => {
						setEditor(e)
						return attachDetection(e)
					}}
				/>
			</div>
		</div>
	)
}
