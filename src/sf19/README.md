# Stockfish 19 Lite, single threaded WebAssembly

The JavaScript and WASM files in this directory come from the unmodified stockfish 19.0.1 npm distribution by the Stockfish developers and Chess.com, LLC. License GPLv3, see Copying.txt. The app starts an independent worker, provides its embedded WASM bytes as a local response and exchanges UCI messages. No engine installation is needed.

- [Upstream version and instructions](https://github.com/nmrugg/stockfish.js/tree/v19.0.1)
- [Source archive](https://codeload.github.com/nmrugg/stockfish.js/tar.gz/refs/tags/v19.0.1), supplied here as stock-source.tar.gz, including build scripts and AUTHORS.
- [Lite NNUE network](https://tests.stockfishchess.org/api/nn/nn-61e7af4bb97d.nnue), included here for rebuilding.
- [Published engine distribution](https://www.npmjs.com/package/stockfish/v/19.0.1)

To compile the engine separately, install Emscripten 6.0.9 and Node.js, then run from this directory in a working copy.

```sh
tar -xzf stock-source.tar.gz
cp nn-61e7af4bb97d.nnue stockfish.js-19.0.1/src/
cd stockfish.js-19.0.1
npm install
npm run build-single-lite
```

See the included upstream README for additional build options. The site builder uses the two already compiled files in sf19, without needing the engine build tools.
