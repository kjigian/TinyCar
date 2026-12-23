; Additions to the standard uninstaller, so that nothing of Tiny Car stays behind.
; Updating also runs the uninstaller (with --updated), and must leave all of this alone.

!macro customUnInit
  Var /GLOBAL dropSave
  StrCpy $dropSave "0"
  ${ifNot} ${isUpdated}
    ClearErrors
    ${GetParameters} $R0
    ${GetOptions} $R0 "/S" $R1
    ${if} ${Errors}
      ; Started from Windows Settings. The app asks this in its own window and passes /S.
      MessageBox MB_YESNO|MB_ICONQUESTION "Delete your parts, miles and settings too?$\r$\n$\r$\nChoose No to keep them in case you install Tiny Car again. They take up almost no space." IDNO keepSave
      StrCpy $dropSave "1"
      keepSave:
    ${endif}
  ${endif}
!macroend

!macro customUnInstall
  ${ifNot} ${isUpdated}
    ; The updater's copy of the installer, over 100 MB.
    RMDir /r "$LOCALAPPDATA\tiny-car-updater"

    ; "Start with Windows"
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "com.tinycar.app"
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run" "com.tinycar.app"

    ; Browser caches go either way. The save goes only if asked (--delete-app-data is handled later).
    ${if} $dropSave == "1"
      RMDir /r "$APPDATA\Tiny Car"
    ${elseif} ${FileExists} "$APPDATA\Tiny Car\settings.json"
      CreateDirectory "$APPDATA\Tiny Car.keep"
      ClearErrors
      Rename "$APPDATA\Tiny Car\settings.json" "$APPDATA\Tiny Car.keep\settings.json"
      ${ifNot} ${Errors}
        RMDir /r "$APPDATA\Tiny Car"
        CreateDirectory "$APPDATA\Tiny Car"
        Rename "$APPDATA\Tiny Car.keep\settings.json" "$APPDATA\Tiny Car\settings.json"
      ${endif}
      RMDir "$APPDATA\Tiny Car.keep"
    ${endif}
  ${endif}
!macroend
