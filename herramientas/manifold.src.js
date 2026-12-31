import Module from 'manifold-3d';
import wasm from 'manifold-3d/manifold.wasm';
export const listo = Module({ wasmBinary: wasm }).then(m => { m.setup(); return m; });
