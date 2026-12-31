; Walnut64 Windows installer (Inno Setup 6.3 or later).
; Build from the repository root after dist\Walnut64.exe exists:
;   ISCC.exe /DAppVersion=2.7.0 installer\Walnut64.iss
; installer\build-release.ps1 runs the whole pipeline.

#ifndef AppVersion
  #define AppVersion "2.7.0"
#endif
#ifndef BinDir
  #define BinDir "..\dist"
#endif
#define AppName "Walnut64"
#define PreviousName "Woodpush"
#define AppExe "Walnut64.exe"
#define AppPublisher "Roman Vahabov & Fateh ""Bio"" Mammadzada"

[Setup]
; Never change AppId: upgrades and the uninstaller entry depend on it.
AppId={{8E5B3C2A-6F1D-4B7E-9A40-2D7C1F3E5A91}
AppName={#AppName}
AppVersion={#AppVersion}
AppVerName={#AppName} {#AppVersion}
AppPublisher={#AppPublisher}
AppCopyright=Copyright (C) 2026 {#AppPublisher}
VersionInfoVersion={#AppVersion}.0
VersionInfoProductName={#AppName}
VersionInfoProductVersion={#AppVersion}
VersionInfoDescription={#AppName} Setup
VersionInfoCompany={#AppPublisher}
VersionInfoCopyright=Copyright (C) 2026 {#AppPublisher}
DefaultDirName={autopf}\{#AppName}
DefaultGroupName={#AppName}
UsePreviousGroup=no
DisableDirPage=no
AllowNoIcons=yes
; Per-user install by default (no UAC prompt); users may choose all-users.
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog commandline
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
LicenseFile=..\LICENSE
SetupIconFile=..\assets\icon.ico
UninstallDisplayIcon={app}\{#AppExe}
UninstallDisplayName={#AppName}
OutputDir=..\dist
OutputBaseFilename={#AppName}-{#AppVersion}-setup-x64
WizardStyle=modern
Compression=lzma2/max
SolidCompression=yes
; Upgrades: ask a running Walnut64 to close via Restart Manager, then replace files.
CloseApplications=force
CloseApplicationsFilter=*.exe
RestartApplications=no
SetupMutex=Walnut64SetupMutex

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"
Name: "russian"; MessagesFile: "compiler:Languages\Russian.isl"

[CustomMessages]
WebView2Missing=Walnut64 needs the Microsoft Edge WebView2 Runtime, which was not found on this PC. Install the Evergreen Runtime from Microsoft before starting Walnut64.

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked

[InstallDelete]
; Remove only the previous product's shortcuts and executable on an in-place upgrade.
Type: files; Name: "{app}\{#PreviousName}.exe"; Check: PreviousInstall
Type: files; Name: "{autodesktop}\{#PreviousName}.lnk"; Check: PreviousInstall
Type: files; Name: "{autoprograms}\{#PreviousName}\{#PreviousName}.lnk"; Check: PreviousInstall
Type: files; Name: "{autoprograms}\{#PreviousName}\{cm:UninstallProgram,{#PreviousName}}.lnk"; Check: PreviousInstall
Type: dirifempty; Name: "{autoprograms}\{#PreviousName}"; Check: PreviousInstall

[Files]
Source: "{#BinDir}\{#AppExe}"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\LICENSE"; DestDir: "{app}"; DestName: "LICENSE.txt"; Flags: ignoreversion
Source: "..\CREDITS.md"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\README.md"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\licenses\*"; DestDir: "{app}\licenses"; Flags: ignoreversion

[Icons]
Name: "{group}\{#AppName}"; Filename: "{app}\{#AppExe}"
Name: "{group}\{cm:UninstallProgram,{#AppName}}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExe}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#AppExe}"; Description: "{cm:LaunchProgram,{#AppName}}"; Flags: nowait postinstall skipifsilent

[UninstallRun]
; Ask a running Walnut64 to close (no /F) so the last position is saved.
Filename: "{sys}\taskkill.exe"; Parameters: "/IM {#AppExe}"; Flags: runhidden; RunOnceId: "CloseWalnut64"

; Saves live in %APPDATA%\Walnut64 and are intentionally kept on uninstall.

[Code]
const
  WebView2Key = 'Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}';

function PreviousInstall: Boolean;
var
  OldDir, OldTitle: String;
begin
  Result := RegQueryStringValue(HKA,
    'Software\Microsoft\Windows\CurrentVersion\Uninstall\{8E5B3C2A-6F1D-4B7E-9A40-2D7C1F3E5A91}_is1',
    'InstallLocation', OldDir) and
    RegQueryStringValue(HKA,
    'Software\Microsoft\Windows\CurrentVersion\Uninstall\{8E5B3C2A-6F1D-4B7E-9A40-2D7C1F3E5A91}_is1',
    'DisplayName', OldTitle) and
    (CompareText(OldTitle, '{#PreviousName}') = 0) and
    (CompareText(AddBackslash(OldDir), AddBackslash(ExpandConstant('{app}'))) = 0);
end;

function HasWebView2(RootKey: Integer; SubKey: String): Boolean;
var
  Version: String;
begin
  Result := RegQueryStringValue(RootKey, SubKey, 'pv', Version) and (Version <> '') and (Version <> '0.0.0.0');
end;

function WebView2Installed: Boolean;
begin
  Result := HasWebView2(HKLM, 'SOFTWARE\WOW6432Node\' + WebView2Key) or
            HasWebView2(HKLM, 'SOFTWARE\' + WebView2Key) or
            HasWebView2(HKCU, 'Software\' + WebView2Key);
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  if (CurStep = ssPostInstall) and not WebView2Installed and not WizardSilent then
    MsgBox(CustomMessage('WebView2Missing'), mbInformation, MB_OK);
end;
