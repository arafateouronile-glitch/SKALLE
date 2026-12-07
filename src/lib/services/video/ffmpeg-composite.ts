import { execFile } from "child_process";
import { promisify } from "util";
import { writeFile, readFile, unlink } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const ffmpegBin = require("ffmpeg-static") as string;

const exec = promisify(execFile);

function tmp(name: string) {
  return join(tmpdir(), `skalle-${Date.now()}-${Math.random().toString(36).slice(2)}-${name}`);
}

async function run(args: string[]): Promise<void> {
  await exec(ffmpegBin, args);
}

async function cleanup(paths: string[]) {
  await Promise.all(paths.map((p) => unlink(p).catch(() => {})));
}

export async function burnSubtitles(videoBuffer: Buffer, assContent: string): Promise<Buffer> {
  const input = tmp("sub_in.mp4");
  const subs = tmp("subs.ass");
  const output = tmp("sub_out.mp4");
  await Promise.all([writeFile(input, videoBuffer), writeFile(subs, assContent, "utf8")]);
  try {
    await run([
      "-i", input,
      "-vf", `ass=${subs}`,
      "-c:v", "libx264", "-crf", "18", "-preset", "fast",
      "-c:a", "copy", "-movflags", "+faststart", "-y", output,
    ]);
    return await readFile(output);
  } finally {
    await cleanup([input, subs, output]);
  }
}

export async function exportSquareVideo(videoBuffer: Buffer): Promise<Buffer> {
  const input = tmp("sq_in.mp4");
  const output = tmp("sq_out.mp4");
  await writeFile(input, videoBuffer);
  try {
    await run([
      "-i", input,
      "-vf", "crop=iw:iw:0:ih*0.08,scale=1080:1080",
      "-c:v", "libx264", "-crf", "18", "-preset", "fast",
      "-c:a", "copy", "-movflags", "+faststart", "-y", output,
    ]);
    return await readFile(output);
  } finally {
    await cleanup([input, output]);
  }
}

export async function exportLandscapeVideo(videoBuffer: Buffer): Promise<Buffer> {
  const input = tmp("ls_in.mp4");
  const output = tmp("ls_out.mp4");
  await writeFile(input, videoBuffer);
  try {
    await run([
      "-i", input,
      "-filter_complex",
      "[0:v]scale=1920:1080,boxblur=30:30[bg];[0:v]scale=-1:1080[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2[v]",
      "-map", "[v]", "-map", "0:a?",
      "-c:v", "libx264", "-crf", "18", "-preset", "fast",
      "-movflags", "+faststart", "-y", output,
    ]);
    return await readFile(output);
  } finally {
    await cleanup([input, output]);
  }
}

export async function extractThumbnailAt(videoBuffer: Buffer, timestampSeconds: number): Promise<Buffer> {
  const input = tmp("thumb_in.mp4");
  const output = tmp("thumb_out.jpg");
  await writeFile(input, videoBuffer);
  try {
    await run([
      "-ss", String(Math.max(0, timestampSeconds)),
      "-i", input,
      "-vframes", "1", "-q:v", "2", "-y", output,
    ]);
    return await readFile(output);
  } finally {
    await cleanup([input, output]);
  }
}

export async function extendVideoToSeconds(videoBuffer: Buffer, targetSeconds: number): Promise<Buffer> {
  const input = tmp("ext_in.mp4");
  const output = tmp("ext_out.mp4");
  await writeFile(input, videoBuffer);
  try {
    await run([
      "-stream_loop", "-1",
      "-i", input,
      "-t", String(Math.ceil(targetSeconds)),
      "-c:v", "libx264", "-crf", "18", "-preset", "fast",
      "-an", "-movflags", "+faststart", "-y", output,
    ]);
    return await readFile(output);
  } finally {
    await cleanup([input, output]);
  }
}

export async function splitAudio(audioBuffer: Buffer, splitAtSeconds: number): Promise<{ before: Buffer; after: Buffer }> {
  const input = tmp("sa_in.mp3");
  const before = tmp("sa_before.mp3");
  const after = tmp("sa_after.mp3");
  await writeFile(input, audioBuffer);
  try {
    await run(["-i", input, "-t", String(splitAtSeconds), "-acodec", "copy", "-y", before]);
    await run(["-i", input, "-ss", String(splitAtSeconds), "-acodec", "copy", "-y", after]);
    return { before: await readFile(before), after: await readFile(after) };
  } finally {
    await cleanup([input, before, after]);
  }
}

export async function stitchVideos(buffers: Buffer[]): Promise<Buffer> {
  if (buffers.length === 1) return buffers[0];
  const inputs = buffers.map((_, i) => tmp(`sv_in_${i}.mp4`));
  const output = tmp("sv_out.mp4");
  await Promise.all(buffers.map((buf, i) => writeFile(inputs[i], buf)));
  const interleaved = inputs.map((_, i) => `[${i}:v][${i}:a]`).join("");
  try {
    await run([
      ...inputs.flatMap((p) => ["-i", p]),
      "-filter_complex", `${interleaved}concat=n=${buffers.length}:v=1:a=1[v][a]`,
      "-map", "[v]", "-map", "[a]",
      "-c:v", "libx264", "-crf", "18", "-preset", "fast",
      "-c:a", "aac", "-movflags", "+faststart", "-y", output,
    ]);
    return await readFile(output);
  } finally {
    await cleanup([...inputs, output]);
  }
}

export async function concatenateVideos(buffers: Buffer[]): Promise<Buffer> {
  if (buffers.length === 1) return buffers[0];
  const inputs = buffers.map((_, i) => tmp(`cat_in_${i}.mp4`));
  const output = tmp("cat_out.mp4");
  await Promise.all(buffers.map((buf, i) => writeFile(inputs[i], buf)));
  const filterParts = inputs.map((_, i) => `[${i}:v]`).join("");
  try {
    await run([
      ...inputs.flatMap((p) => ["-i", p]),
      "-filter_complex", `${filterParts}concat=n=${buffers.length}:v=1:a=0[v]`,
      "-map", "[v]",
      "-c:v", "libx264", "-crf", "18", "-preset", "fast",
      "-an", "-movflags", "+faststart", "-y", output,
    ]);
    return await readFile(output);
  } finally {
    await cleanup([...inputs, output]);
  }
}

export async function compositeScreenOnUGC(ugcBuffer: Buffer, screenBuffer: Buffer): Promise<Buffer> {
  const ugc = tmp("ugc.mp4");
  const screen = tmp("screen.mp4");
  const output = tmp("composite_out.mp4");
  await Promise.all([writeFile(ugc, ugcBuffer), writeFile(screen, screenBuffer)]);
  try {
    await run([
      "-i", ugc, "-i", screen,
      "-filter_complex",
      "[1:v]scale=iw*0.43:-1,pad=iw+8:ih+8:4:4:color=white,setsar=1[pip];[0:v][pip]overlay=W-w-24:24:shortest=1[v]",
      "-map", "[v]", "-map", "0:a?",
      "-c:v", "libx264", "-preset", "fast", "-crf", "18",
      "-movflags", "+faststart", "-y", output,
    ]);
    return await readFile(output);
  } finally {
    await cleanup([ugc, screen, output]);
  }
}
