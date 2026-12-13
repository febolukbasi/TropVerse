# Third-party notices

## lib/ffmpeg — @ffmpeg/ffmpeg 0.12.15

ffmpeg.wasm by Jerome Wu and contributors. MIT License.
Source: https://github.com/ffmpegwasm/ffmpeg.wasm

Unmodified copy of `dist/esm` from the `@ffmpeg/ffmpeg` npm package.

## lib/ffmpeg-core — @ffmpeg/core 0.12.10

FFmpeg compiled to WebAssembly by the ffmpeg.wasm project. GPL-2.0-or-later.
It includes FFmpeg (https://ffmpeg.org) and libraries such as x264, LAME, libvpx, libvorbis, libogg and zlib.
Source: https://github.com/ffmpegwasm/ffmpeg.wasm (folder `src`, build scripts in `build`)

`ffmpeg-core.wasm` from the npm package is stored as two byte-for-byte parts
(`ffmpeg-core.wasm.part0` + `ffmpeg-core.wasm.part1`) and joined in the browser at load time. To rebuild the
original file: `cat ffmpeg-core.wasm.part0 ffmpeg-core.wasm.part1 > ffmpeg-core.wasm`.

The GNU General Public License v2: https://www.gnu.org/licenses/old-licenses/gpl-2.0.html
