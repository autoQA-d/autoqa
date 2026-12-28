; One file: installs AutoQA for the current user, no administrator rights, no other programs needed.
Unicode true
SetCompressor /SOLID lzma
!include MUI2.nsh
!include FileFunc.nsh
Name "AutoQA"
OutFile "release/AutoQA-Setup-${VERSION}.exe"
InstallDir "$LOCALAPPDATA\Programs\AutoQA"
RequestExecutionLevel user
ManifestDPIAware true
BrandingText "AutoQA ${VERSION}"
VIProductVersion "${VERSION}.0"
VIAddVersionKey ProductName "AutoQA"
VIAddVersionKey CompanyName "AutoQA"
VIAddVersionKey FileDescription "AutoQA Setup"
VIAddVersionKey LegalCopyright "AutoQA"
VIAddVersionKey FileVersion "${VERSION}"
VIAddVersionKey ProductVersion "${VERSION}"
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "release/side.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "release/side.bmp"
!define MUI_FINISHPAGE_RUN "$INSTDIR\AutoQA.exe"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "Russian"
!insertmacro MUI_LANGUAGE "Ukrainian"
!insertmacro MUI_LANGUAGE "Polish"
!insertmacro MUI_LANGUAGE "German"
!insertmacro MUI_LANGUAGE "French"
!insertmacro MUI_LANGUAGE "Spanish"
!insertmacro MUI_LANGUAGE "Italian"
!insertmacro MUI_LANGUAGE "PortugueseBR"
!insertmacro MUI_LANGUAGE "SimpChinese"
!insertmacro MUI_LANGUAGE "Japanese"
!insertmacro MUI_LANGUAGE "Korean"
LangString running ${LANG_ENGLISH} "AutoQA is still running. Quit it (right-click its icon near the clock, then Quit) and press Retry."
LangString running ${LANG_RUSSIAN} "AutoQA ещё работает. Закройте её (правой кнопкой по значку возле часов, затем «Выйти») и нажмите «Повторить»."
LangString running ${LANG_UKRAINIAN} "AutoQA ще працює. Закрийте її (правою кнопкою по значку біля годинника, потім «Вийти») і натисніть «Повторити»."
LangString running ${LANG_POLISH} "AutoQA nadal działa. Zamknij program (prawy przycisk na ikonie obok zegara) i kliknij Ponów."
LangString running ${LANG_GERMAN} "AutoQA läuft noch. Beenden Sie das Programm (Rechtsklick auf das Symbol neben der Uhr) und klicken Sie auf Wiederholen."
LangString running ${LANG_FRENCH} "AutoQA est encore ouvert. Quittez-le (clic droit sur son icône près de l’horloge), puis cliquez sur Réessayer."
LangString running ${LANG_SPANISH} "AutoQA sigue abierto. Ciérrelo (clic derecho en su icono junto al reloj) y pulse Reintentar."
LangString running ${LANG_ITALIAN} "AutoQA è ancora aperto. Chiudilo (clic destro sull’icona accanto all’orologio) e premi Riprova."
LangString running ${LANG_PORTUGUESEBR} "O AutoQA ainda está aberto. Feche-o (clique direito no ícone ao lado do relógio) e clique em Repetir."
LangString running ${LANG_SIMPCHINESE} "AutoQA 仍在运行。请退出它（右键单击时钟旁的图标），然后点击“重试”。"
LangString running ${LANG_JAPANESE} "AutoQA がまだ動いています。時計の横のアイコンを右クリックして終了し、「再試行」を押してください。"
LangString running ${LANG_KOREAN} "AutoQA가 아직 실행 중입니다. 시계 옆 아이콘을 오른쪽 클릭해 종료한 뒤 '다시 시도'를 누르세요."

; Closes the copy that runs from this folder and waits until Windows lets go of its files.
; The installer is a 32-bit program: only the 64-bit PowerShell (Sysnative) sees where a 64-bit program runs from.
!macro CloseApp un
Function ${un}CloseApp
 System::Call 'Kernel32::SetEnvironmentVariable(t "AUTOQA_DIR", t "$INSTDIR")'
 StrCpy $1 "$WINDIR\Sysnative\WindowsPowerShell\v1.0\powershell.exe"
 IfFileExists "$1" kill
 StrCpy $1 "powershell"
 kill:
 nsExec::Exec `"$1" -NoProfile -NonInteractive -Command "Get-Process AutoQA -ErrorAction SilentlyContinue | Where-Object { $$_.Path -eq (Join-Path $$env:AUTOQA_DIR 'AutoQA.exe') } | Stop-Process -Force"`
 Pop $0
 StrCpy $2 0
 check:
 IfFileExists "$INSTDIR\AutoQA.exe" 0 free
 ClearErrors
 FileOpen $3 "$INSTDIR\AutoQA.exe" a
 IfErrors busy
 FileClose $3
 ; Every helper process holds this library, and they leave a moment after the main one.
 IfFileExists "$INSTDIR\ffmpeg.dll" 0 free
 ClearErrors
 FileOpen $3 "$INSTDIR\ffmpeg.dll" a
 IfErrors busy
 FileClose $3
 Goto free
 busy:
 IntOp $2 $2 + 1
 Sleep 500
 IntCmp $2 16 0 check
 MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$(running)" /SD IDCANCEL IDRETRY kill
 SetErrorLevel 3
 Abort
 free:
FunctionEnd
!macroend
!insertmacro CloseApp ""
!insertmacro CloseApp "un."
Section
 SetOutPath "$INSTDIR"
 Call CloseApp
 RMDir /r "$INSTDIR\resources"
 !include "release/files.nsh"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 CreateShortcut "$SMPROGRAMS\AutoQA.lnk" "$INSTDIR\AutoQA.exe"
 CreateShortcut "$DESKTOP\AutoQA.lnk" "$INSTDIR\AutoQA.exe"
 WriteRegStr HKCU "Software\Classes\autoqa" "" "URL:AutoQA"
 WriteRegStr HKCU "Software\Classes\autoqa" "URL Protocol" ""
 WriteRegStr HKCU "Software\Classes\autoqa\shell\open\command" "" '"$INSTDIR\AutoQA.exe" "%1"'
 WriteRegStr HKCU "Software\Classes\AppUserModelId\AutoQA.App" "DisplayName" "AutoQA"
 WriteRegStr HKCU "Software\Classes\AppUserModelId\AutoQA.App" "IconUri" "$INSTDIR\resources\app\ui\icon.png"
 !define U "Software\Microsoft\Windows\CurrentVersion\Uninstall\AutoQA"
 WriteRegStr HKCU "${U}" "DisplayName" "AutoQA"
 WriteRegStr HKCU "${U}" "DisplayVersion" "${VERSION}"
 WriteRegStr HKCU "${U}" "Publisher" "AutoQA"
 WriteRegStr HKCU "${U}" "DisplayIcon" "$INSTDIR\AutoQA.exe"
 WriteRegStr HKCU "${U}" "InstallLocation" "$INSTDIR"
 WriteRegStr HKCU "${U}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
 WriteRegStr HKCU "${U}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
 WriteRegDWORD HKCU "${U}" "NoModify" 1
 WriteRegDWORD HKCU "${U}" "NoRepair" 1
 ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
 IntFmt $0 "0x%08X" $0
 WriteRegDWORD HKCU "${U}" "EstimatedSize" "$0"
SectionEnd
; Removes only what the installer created. Projects and reports in AppData stay.
Section Uninstall
 Call un.CloseApp
 !include "release/unfiles.nsh"
 Delete "$INSTDIR\debug.log"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
 Delete "$SMPROGRAMS\AutoQA.lnk"
 Delete "$DESKTOP\AutoQA.lnk"
 DeleteRegKey HKCU "Software\Classes\autoqa"
 DeleteRegKey HKCU "Software\Classes\AppUserModelId\AutoQA.App"
 DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "AutoQA"
 DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run" "AutoQA"
 DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\AutoQA"
SectionEnd
