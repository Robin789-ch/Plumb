import { SelectionForegroundOverlayUtil } from 'tldraw'

type SelectionState = { showCornerRotateHandles: boolean; showMobileRotateHandle: boolean } | null

/**
 * tldraw's selection foreground with its round rotate handle shown for a mouse too, not only on
 * touch screens. tldraw already handles dragging it.
 */
// shortcut: overrides tldraw's private _computeSelectionState; recheck it when upgrading tldraw.
export class RotateHandleOverlay extends SelectionForegroundOverlayUtil {
	constructor(...args: ConstructorParameters<typeof SelectionForegroundOverlayUtil>) {
		super(...args)
		const self = this as unknown as { _computeSelectionState(): SelectionState }
		const compute = self._computeSelectionState.bind(this)
		self._computeSelectionState = () => {
			const state = compute()
			if (state) state.showMobileRotateHandle ||= state.showCornerRotateHandles
			return state
		}
	}
}
