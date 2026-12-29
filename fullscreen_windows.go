package main

import (
	web "github.com/jchv/go-webview2"
	"unsafe"
)

// WebView2's document fullscreen alone leaves the native title bar visible.
// Save WINDOWPLACEMENT so exit also restores a previously maximized window.
func bindFullscreen(w web.WebView) error {
	type rect struct{ Left, Top, Right, Bottom int32 }
	type monitor struct {
		Size         uint32
		Bounds, Work rect
		Flags        uint32
	}
	type placement struct {
		Size, Flags, Show uint32
		Points            [4]int32
		Bounds            rect
	}
	var prev placement
	var style uintptr
	var active bool
	hwnd := uintptr(w.Window())
	call := func(name string, args ...uintptr) uintptr {
		ret, _, _ := user32.NewProc(name).Call(args...)
		return ret
	}
	const styleID = ^uintptr(15)
	return w.Bind("woodpushFullscreen", func(enable bool) bool {
		if enable == active {
			return active
		}
		if enable {
			mon := call("MonitorFromWindow", hwnd, 2)
			var m monitor
			m.Size = uint32(unsafe.Sizeof(m))
			prev.Size = uint32(unsafe.Sizeof(prev))
			if call("GetMonitorInfoW", mon, uintptr(unsafe.Pointer(&m))) == 0 || call("GetWindowPlacement", hwnd, uintptr(unsafe.Pointer(&prev))) == 0 {
				return false
			}
			if prev.Show == 3 {
				call("ShowWindow", hwnd, 9)
			}
			style = call("GetWindowLongW", hwnd, styleID)
			call("SetWindowLongW", hwnd, styleID, style&^0x00CF0000)
			b := m.Bounds
			call("SetWindowPos", hwnd, 0, uintptr(b.Left), uintptr(b.Top), uintptr(b.Right-b.Left), uintptr(b.Bottom-b.Top), 0x24)
		} else {
			call("SetWindowLongW", hwnd, styleID, style)
			call("SetWindowPlacement", hwnd, uintptr(unsafe.Pointer(&prev)))
			call("SetWindowPos", hwnd, 0, 0, 0, 0, 0, 0x27)
		}
		active = enable
		return active
	})
}
