# Woodpush 2.5 branding and migration checklist

Product: **Woodpush**. Developers: **Roman Vahabov & Fateh "Bio" Mammadzada**.

This is an incremental foundation, not a complete 2.5 release. The Windows manifest now identifies Woodpush, but `rsrc_windows_amd64.syso` must be regenerated with `rsrc -ico icon.ico -manifest app.manifest -arch amd64` before distributing a Windows executable. Verify the Go window title, About modal, package metadata and PGN export headers. Keep the legacy save-directory identifier only as a migration input, never as visible branding; preserve the original save file and avoid overwriting an existing destination.

**Distribution gate:** Rebuild `app/bundle.js` after game source changes, run `python package.py` to regenerate the embedded `source.zip`, verify `stockfish-source.zip` and `licenses/` are included, then run JavaScript and Go tests and the Windows cross-build. Do not publish or merge a release with stale generated resources. Features not implemented yet remain documented in ROADMAP.md.
