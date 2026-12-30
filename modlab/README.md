# MODLAB KZ — prototype

A separate experimental front-end concept for the GT SHOP KZ repository.

## Open locally

1. Clone the repository.
2. Check out the \`modlab-development\` branch.
3. Open \`modlab/index.html\` in a browser.

The prototype is plain HTML, CSS and JavaScript. It reuses image assets from the existing \`/assets\` folder.

## Included in this prototype

- Responsive MODLAB landing page.
- Vehicle selector and visual concept preview.
- Ride-height, wheel, body-kit, exhaust and color options.
- Live illustrative parts-budget calculation in KZT.
- Save build to browser localStorage.
- Copy build specification to clipboard.
- Marketplace sample cards that feed options into the configurator.
- Partner-network and workshop concept sections.

## Important limitations

This is a front-end prototype, not a live marketplace. Product names, images and prices are demonstration content; no inventory, fitment, supplier pricing or partner workshops are connected. The preview is not a 3D configurator and does not validate part compatibility. Save-build works only in the current browser. Partner requests and checkout are not connected. No AI image generation, backend or authentication is included yet.

## Next engineering steps

1. Define the product and vehicle data model.
2. Add real supplier inventory, verified fitment and price freshness.
3. Connect accounts and cloud-saved builds.
4. Integrate AI render generation as a separate opt-in step.
5. Add workshop profiles, quote requests and a partner dashboard.
