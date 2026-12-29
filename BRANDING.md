# Woodpush 2.5 branding and migration checklist

Product: Woodpush. Developers: Roman Vahabov & Fateh "Bio" Mammadzada.

The current source branch is an incremental foundation, not a complete 2.5 release. Before shipping: regenerate the Windows `.syso` resource from `app.manifest`, replace legacy product strings in Go window title and application metadata, update the About dialog and README, and update the Python source-archive prefix. The former application's save-directory identifier must be recognized solely for backward-compatible migration, never displayed as product branding. Keep old save files intact and do not modify third-party notices. Do not distribute a renamed binary before its embedded `source.zip` and license files have been regenerated.
