package main

import (
	web "github.com/jchv/go-webview2"
	"syscall"
	"unsafe"
)

// DWM expects COLORREF (0x00bbggrr). Older Windows builds may support
// immersive dark mode but ignore explicit Windows 11 caption colors.
func bindFrame(w web.WebView) error {
	hwnd := uintptr(w.Window())
	attr := syscall.NewLazyDLL("dwmapi.dll").NewProc("DwmSetWindowAttribute")
	set := func(id uintptr, value uint32) bool {
		hr, _, _ := attr.Call(hwnd, id, uintptr(unsafe.Pointer(&value)), unsafe.Sizeof(value))
		return hr == 0
	}
	return w.Bind("walnut64Frame", func(dark, contrast bool) {
		if attr.Find() != nil {
			return
		}
		var immersive uint32
		border, caption, text := uint32(0xced9de), uint32(0xfafeff), uint32(0x232a31)
		if contrast {
			// Let the system supply the user's high-contrast palette.
			border, caption, text = 0xffffffff, 0xffffffff, 0xffffffff
		} else if dark {
			immersive = 1
			border, caption, text = 0x4c534a, 0x272a24, 0xe7eef0
		}
		if !set(20, immersive) {
			set(19, immersive)
		}
		set(34, border)
		set(35, caption)
		set(36, text)
		user32.NewProc("RedrawWindow").Call(hwnd, 0, 0, 0x0401) // RDW_FRAME | RDW_INVALIDATE
	})
}
