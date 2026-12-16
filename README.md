# Kissogram

A glossy, Y2K-inspired digital letter studio for writing a personal note, adding lipstick-kiss stamps and stickers, and sharing a magazine-cover keepsake.

**Live site:** <https://astafofo.github.io/kissogram/>

## Features

- Editable letter with nickname, four lipstick colors, and selectable paper finishes
- Add, drag, rotate, resize, and remove kiss stamps; add decorative stickers
- Undo and redo editor changes
- Animated magazine reveal with a personalized back cover
- Shareable link and locally generated PNG download
- Responsive layout and reduced-motion support

## Technology

HTML, CSS, vanilla JavaScript, and original local SVG artwork. No build process or runtime dependencies are required.

## Usage

Open `index.html`, write a note, choose a paper finish and lipstick color, then add and arrange stamps. **Flip to the back cover** previews the personalized ending. Use **Download letter** or **Share** to save or pass along the composition.

## GitHub Pages

Upload the folder contents to a repository root and select **Settings → Pages → Deploy from a branch → main → /(root)**. All local artwork uses relative paths.

## Limitations

The editor does not send mail or store a private copy. Shared links contain the letter text and layout in the URL fragment and are readable rather than encrypted. The PNG export is a flattened preview and does not include the 3D page-flip animation.

## Author

[Astafofo](https://github.com/astafofo)

## License

MIT. See [LICENSE](LICENSE).
