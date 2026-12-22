# Change checklist

1. Reproduce the user flow with a public profile. Never publish a personal README during testing.
2. Identify the data source, storage location and refresh behavior. Document local and hosted differences.
3. Keep onboarding optional. Give every action a visible result, loading state or error. Check keyboard navigation, phone widths, light and dark palettes and reduced motion.
4. For designs, use original artwork or licensed material. Test real data, missing fields and long names. Keep optional sections removable.
5. Verify the preview, copied URLs, exported files and restored draft separately. Test the live service with the same palette and handle.
6. Run the checks in [deployment](DEPLOYMENT.md). Review the staged diff for secrets. Commit tested changes in small batches and verify the intended branch.
7. Report limits, external services and any untested live paths. Do not claim production readiness from a local build.
