; Woodpush Windows installer (Inno Setup 6.3 or later).
; Build from the repository root after dist\Woodpush.exe exists:
;   ISCC.exe /DAppVersion=2.5.0 installer\Woodpush.iss
; installer\build-release.ps1 runs the whole pipeline.

#ifndef AppVersion
  #define AppVersion "2.5.0"
#endif
#ifndef BinDir
  #define BinDir "..\dist"
#endif
#define AppName "Woodpush"
#define AppExe "Woodpush.exe"
#define AppPublisher "Roman Vahabov & Fateh ""Bio"" Mammadzada"
#define AppURL "https://<scrubbed-url-domain>/romn4rch/Woodpush"

[Setup]
; Never change AppId: upgrades and the uninstaller entry depend on it.
AppId={{8E5B3C2A-6F1D-4B7E-9A40-2D7C1F3E5A91}
AppName={#AppName}
AppVersion={#AppVersion}
AppVerName={#AppName} {#AppVersion}
AppPublisher={#AppPublisher}
AppCopyright=Copyright (C) 2026 {#AppPublisher}
AppPublisherURL={#AppURL}
AppSupportURL={#AppURL}/issues
AppUpdatesURL={#AppURL}/releases
VersionInfoVersion={#AppVersion}.0
VersionInfoProductName={#AppName}
VersionInfoProductVersion={#AppVersion}
VersionInfoDescription={#AppName} Setup
VersionInfoCompany={#AppPublisher}
VersionInfoCopyright=Copyright (C) 2026 {#AppPublisher}
DefaultDirName={autopf}\{#AppName}
DefaultGroupName={#AppName}
AllowNoIcons=yes
; Per-user install by default (no UAC prompt); users may choose all-users.
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog commandline
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
LicenseFile=..\LICENSE
SetupIconFile=..\icon.ico
UninstallDisplayIcon={app}\{#AppExe}
UninstallDisplayName={#AppName}
OutputDir=..\dist
OutputBaseFilename={#AppName}-{#AppVersion}-setup-x64
WizardStyle=modern
Compression=lzma2/max
SolidCompression=yes
; Upgrades: ask a running Woodpush to close via Restart Manager, then replace files.
CloseApplications=force
CloseApplicationsFilter=*.exe
RestartApplications=no
SetupMutex=WoodpushSetupMutex

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"
Name: "russian"; MessagesFile: "compiler:Languages\Russian.isl"

[CustomMessages]
WebView2Missing=Woodpush needs the Microsoft Edge WebView2 Runtime, which was not found on this PC. Install the Evergreen Runtime from Microsoft before starting Woodpush.

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked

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
; Ask a running Woodpush to close (no /F) so the last position is saved.
Filename: "{sys}\taskkill.exe"; Parameters: "/IM {#AppExe}"; Flags: runhidden; RunOnceId: "CloseWoodpush"

; Saves live in %APPDATA%\Woodpush and are intentionally kept on uninstall.

[Code]
const
  WebView2Key = 'Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}';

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
