package main

import (
	web "github.com/jchv/go-webview2"
	"github.com/jchv/go-webview2/webviewloader"
	"os"
	"path/filepath"
	"runtime"
	"syscall"
	"unsafe"
)

const (
	appName = "Woodpush"
	// legacyName is the pre-2.5 folder name. It is read only to migrate saves.
	legacyName = "KnightShift"
)

func init() { runtime.LockOSThread() }

var user32 = syscall.NewLazyDLL("user32.dll")

func message(s string) {
	a, _ := syscall.UTF16PtrFromString(s)
	b, _ := syscall.UTF16PtrFromString(appName)
	user32.NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(a)), uintptr(unsafe.Pointer(b)), 16)
}
func main() {
	cache, e := os.UserCacheDir()
	if e != nil {
		message(e.Error())
		return
	}
	base, e := os.UserConfigDir()
	if e != nil {
		message(e.Error())
		return
	}
	dir := filepath.Join(base, appName)
	// Newest legacy location first. migrateSaves never overwrites an existing
	// games.json and never modifies the legacy file.
	for _, legacy := range []string{filepath.Join(base, legacyName), filepath.Join(cache, legacyName)} {
		if e = migrateSaves(legacy, dir); e != nil {
			message(e.Error())
			return
		}
	}
	url, stop, e := start(dir)
	if e != nil {
		message(e.Error())
		return
	}
	defer stop()
	if version, e := webviewloader.GetInstalledVersion(); e != nil || version == "" {
		message(appName + " needs Microsoft Edge WebView2 Runtime. Install the Evergreen Runtime from Microsoft and reopen the game.")
		return
	}
	metrics := user32.NewProc("GetSystemMetrics")
	sw, _, _ := metrics.Call(0)
	sh, _, _ := metrics.Call(1)
	dpi, _, _ := user32.NewProc("GetDpiForSystem").Call()
	scale := max(uint(dpi), 96)
	w := web.NewWithOptions(web.WebViewOptions{AutoFocus: true, DataPath: filepath.Join(dir, "WebView"), WindowOptions: web.WindowOptions{Title: appName, Width: min(1270*scale/96, uint(sw)*94/100), Height: min(940*scale/96, uint(sh)*90/100), Center: true, IconId: 2}})
	if w == nil {
		message("Could not start the game window. Please check WebView2.")
		return
	}
	defer w.Destroy()
	w.SetSize(530, 480, web.HintMin)
	if err := bindFullscreen(w); err != nil {
		message(err.Error())
		return
	}
	w.Navigate(url)
	w.Run()
}
