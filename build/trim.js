// Leaves out the parts of Electron that Tiny Car never uses.
const fs = require('fs');
const path = require('path');

// The shader compiler for WebGPU. The car is drawn with ordinary canvas.
const UNUSED = ['dxcompiler.dll', 'dxil.dll'];

exports.default = async ({ appOutDir }) => {
  for (const file of UNUSED) fs.rmSync(path.join(appOutDir, file), { force: true });
};
