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
Section
 SetOutPath "$INSTDIR"
 ; Closes only the copy that runs from this folder.
 nsExec::Exec `powershell -NoProfile -Command "Get-Process AutoQA -ErrorAction SilentlyContinue | Where-Object { $$_.Path -eq '$INSTDIR\AutoQA.exe' } | Stop-Process -Force"`
 Pop $0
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
 nsExec::Exec `powershell -NoProfile -Command "Get-Process AutoQA -ErrorAction SilentlyContinue | Where-Object { $$_.Path -eq '$INSTDIR\AutoQA.exe' } | Stop-Process -Force"`
 Pop $0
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
