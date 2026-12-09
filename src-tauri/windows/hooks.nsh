; Registers plumb.exe with Windows, so Win+R "plumb", `start plumb` and
; PowerShell's `Start-Process plumb` find it, without editing the user's PATH.
!macro NSIS_HOOK_POSTINSTALL
  WriteRegStr SHCTX "Software\Microsoft\Windows\CurrentVersion\App Paths\plumb.exe" "" "$INSTDIR\plumb.exe"
!macroend

!macro NSIS_HOOK_POSTUNINSTALL
  DeleteRegKey SHCTX "Software\Microsoft\Windows\CurrentVersion\App Paths\plumb.exe"
!macroend
