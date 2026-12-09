; Registers drawshapes.exe with Windows, so Win+R "drawshapes", `start drawshapes` and
; PowerShell's `Start-Process drawshapes` find it, without editing the user's PATH.
!macro NSIS_HOOK_POSTINSTALL
  WriteRegStr SHCTX "Software\Microsoft\Windows\CurrentVersion\App Paths\drawshapes.exe" "" "$INSTDIR\drawshapes.exe"
!macroend

!macro NSIS_HOOK_POSTUNINSTALL
  DeleteRegKey SHCTX "Software\Microsoft\Windows\CurrentVersion\App Paths\drawshapes.exe"
!macroend
