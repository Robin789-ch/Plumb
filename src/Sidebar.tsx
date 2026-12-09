import { useState } from 'react'
import { atom, PageRecordType, useEditor, useValue, type Editor, type TLPageId } from 'tldraw'

const OPEN_KEY = 'drawshapes:sidebar'

/** Whether the boards sidebar shows. Boards are tldraw pages, so they persist and undo with the drawing. */
export const sidebarOpen = atom('sidebarOpen', localStorage.getItem(OPEN_KEY) !== 'closed')
export function toggleSidebar() {
	sidebarOpen.set(!sidebarOpen.get())
	localStorage.setItem(OPEN_KEY, sidebarOpen.get() ? 'open' : 'closed')
}

const SidebarIcon = () => (
	<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
		<rect x="1.5" y="2.5" width="13" height="11" rx="2" />
		<path d="M6 2.5v11" />
	</svg>
)

/** Sits where tldraw's page menu was: toggles the sidebar and names the open board. */
export function BoardsButton() {
	const editor = useEditor()
	const name = useValue('board name', () => editor.getCurrentPage().name, [editor])
	const open = useValue(sidebarOpen)
	return (
		<button className="boards-button" onClick={toggleSidebar} title={`${open ? 'Hide' : 'Show'} boards (Ctrl+\\)`}>
			<SidebarIcon />
			{!open && <span>{name}</span>}
		</button>
	)
}

export function Sidebar({ editor }: { editor: Editor }) {
	const pages = useValue('pages', () => editor.getPages(), [editor])
	const currentId = useValue('current page', () => editor.getCurrentPageId(), [editor])
	const dark = useValue('dark mode', () => editor.getColorMode() === 'dark', [editor])
	const [renaming, setRenaming] = useState<TLPageId | null>(null)

	const create = () => {
		const id = PageRecordType.createId()
		editor.markHistoryStoppingPoint('new board')
		editor.createPage({ id, name: 'Untitled' })
		editor.setCurrentPage(id)
		setRenaming(id)
	}
	// No confirm dialog (Tauri's macOS and Linux webviews may not show one): Ctrl+Z brings the board back.
	const remove = (id: TLPageId) => {
		editor.markHistoryStoppingPoint('delete board')
		editor.deletePage(id)
	}
	const rename = (id: TLPageId, name: string) => {
		setRenaming(null)
		if (name.trim()) editor.renamePage(id, name.trim())
	}

	return (
		<nav className={`sidebar ${dark ? 'tl-theme__dark' : 'tl-theme__light'}`}>
			<div className="sidebar__header">Boards</div>
			<ul className="sidebar__list">
				{pages.map((page) => (
					<li
						key={page.id}
						className={`sidebar__item ${page.id === currentId ? 'is-current' : ''}`}
						onClick={() => editor.setCurrentPage(page.id)}
						onDoubleClick={() => setRenaming(page.id)}
					>
						{renaming === page.id ? (
							<input
								className="sidebar__input"
								defaultValue={page.name}
								autoFocus
								onFocus={(e) => e.target.select()}
								onBlur={(e) => rename(page.id, e.target.value)}
								onKeyDown={(e) => {
									if (e.key === 'Enter') rename(page.id, e.currentTarget.value)
									if (e.key === 'Escape') setRenaming(null)
								}}
							/>
						) : (
							<>
								<span className="sidebar__name">{page.name}</span>
								<button className="sidebar__action" title="Rename" onClick={(e) => (e.stopPropagation(), setRenaming(page.id))}>
									<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M10.5 2.5l3 3L6 13H3v-3z" /></svg>
								</button>
								{pages.length > 1 && (
									<button className="sidebar__action" title="Delete (Ctrl+Z to undo)" onClick={(e) => (e.stopPropagation(), remove(page.id))}>
										<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.7 8.5h5.6l.7-8.5" /></svg>
									</button>
								)}
							</>
						)}
					</li>
				))}
			</ul>
			<button className="sidebar__new" onClick={create}>
				<span>+</span> New board
			</button>
			{/* Desert Ant's license asks for a credit users can see. */}
			<div className="sidebar__credit">Powered by Desert Ant Labs</div>
		</nav>
	)
}
