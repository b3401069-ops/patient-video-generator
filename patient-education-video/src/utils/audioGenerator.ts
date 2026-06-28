import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

export interface AudioGenerator {
  generateAudio(text: string): Promise<string>;
}

const PUBLIC_DIR = path.resolve(__dirname, '../../public');
const GENERATED_AUDIO_SUBDIR = 'generated/audio';

function ensureAudioDir(): string {
  const targetDir = path.join(PUBLIC_DIR, GENERATED_AUDIO_SUBDIR);
  fs.mkdirSync(targetDir, { recursive: true });
  return targetDir;
}

function makeAudioFileName(text: string, ext: string): string {
  const hash = crypto
    .createHash('sha1')
    .update(`${text}:${Date.now()}:${Math.random()}`)
    .digest('hex')
    .slice(0, 16);
  return `${hash}.${ext}`;
}

function persistAudioBytes(bytes: Buffer, text: string, ext: string): string {
  const fileName = makeAudioFileName(text, ext);
  fs.writeFileSync(path.join(ensureAudioDir(), fileName), bytes);
  return `${GENERATED_AUDIO_SUBDIR}/${fileName}`;
}

function writeAscii(buffer: Buffer, offset: number, value: string): void {
  buffer.write(value, offset, value.length, 'ascii');
}

function createMockNarrationWav(text: string): Buffer {
  const sampleRate = 24000;
  const maxSeconds = Number(process.env.MOCK_AUDIO_MAX_SECONDS || 45);
  const estimatedSeconds = Math.max(3, Math.ceil(text.length / 18));
  const durationSeconds = Math.min(maxSeconds, estimatedSeconds);
  const samples = sampleRate * durationSeconds;
  const dataSize = samples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  writeAscii(buffer, 0, 'RIFF');
  buffer.writeUInt32LE(36 + dataSize, 4);
  writeAscii(buffer, 8, 'WAVE');
  writeAscii(buffer, 12, 'fmt ');
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  writeAscii(buffer, 36, 'data');
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < samples; i++) {
    const t = i / sampleRate;
    const wordPulse = Math.sin(2 * Math.PI * 3.2 * t) > -0.35 ? 1 : 0;
    const freq = 190 + 45 * Math.sin(2 * Math.PI * 0.7 * t);
    const envelope = 0.18 * wordPulse * (1 - Math.min(1, t / durationSeconds) * 0.25);
    const sample = Math.round(Math.sin(2 * Math.PI * freq * t) * envelope * 32767);
    buffer.writeInt16LE(sample, 44 + i * 2);
  }

  return buffer;
}

export class MockAudioGenerator implements AudioGenerator {
  async generateAudio(text: string): Promise<string> {
    return persistAudioBytes(createMockNarrationWav(text), text, 'wav');
  }
}

export class GoogleTTSGenerator implements AudioGenerator {
  constructor(private apiKey: string) {}

  async generateAudio(text: string): Promise<string> {
    const languageCode = process.env.GOOGLE_TTS_LANGUAGE || 'zh-TW';
    const voiceName = process.env.GOOGLE_TTS_VOICE || 'cmn-TW-Standard-A';
    const speakingRate = Number(process.env.GOOGLE_TTS_SPEAKING_RATE || 1);

    const response = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(this.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: { text },
          voice: { languageCode, name: voiceName },
          audioConfig: {
            audioEncoding: 'MP3',
            speakingRate,
          },
        }),
      }
    );

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Google TTS failed: ${response.status} ${response.statusText} ${body}`);
    }

    const result = (await response.json()) as { audioContent?: string };
    if (!result.audioContent) {
      throw new Error('Google TTS response did not include audioContent');
    }

    return persistAudioBytes(Buffer.from(result.audioContent, 'base64'), text, 'mp3');
  }
}

export class PollyTTSGenerator implements AudioGenerator {
  async generateAudio(): Promise<string> {
    throw new Error('Polly TTS is not implemented yet. Use AUDIO_GENERATOR=google or mock.');
  }
}

export function createAudioGenerator(): AudioGenerator {
  const generatorType = process.env.AUDIO_GENERATOR || 'mock';

  switch (generatorType) {
    case 'google':
      if (!process.env.GOOGLE_TTS_API_KEY) {
        throw new Error('GOOGLE_TTS_API_KEY is required for Google TTS generator');
      }
      return new GoogleTTSGenerator(process.env.GOOGLE_TTS_API_KEY);

    case 'polly':
      return new PollyTTSGenerator();

    case 'mock':
    default:
      return new MockAudioGenerator();
  }
}
