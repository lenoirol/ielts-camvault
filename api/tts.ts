import { EdgeTTS } from '@andresaya/edge-tts';
import { metric } from '@vercel/functions';

const ALLOWED_VOICES = new Set([
  'en-GB-SoniaNeural',
  'en-GB-RyanNeural',
  'en-GB-LibbyNeural',
  'en-US-AvaMultilingualNeural',
  'en-US-AndrewMultilingualNeural',
  'en-US-EmmaMultilingualNeural',
]);

function splitTextIntoChunks(text: string, maxLen = 175): string[] {
  if (text.length <= maxLen) return [text];
  const rawParts = text.split(/(?<=[.!?;,:])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const part of rawParts) {
    if (!part) continue;
    if ((current + ' ' + part).trim().length <= maxLen) {
      current = (current + ' ' + part).trim();
    } else {
      if (current) chunks.push(current);
      if (part.length <= maxLen) {
        current = part;
      } else {
        const words = part.split(/\s+/);
        let sub = '';
        for (const w of words) {
          if ((sub + ' ' + w).trim().length <= maxLen) {
            sub = (sub + ' ' + w).trim();
          } else {
            if (sub) chunks.push(sub);
            sub = w;
          }
        }
        current = sub;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function synthesizeGoogleNeuralFallback(
  text: string,
  isUk: boolean,
  slow: boolean
): Promise<Uint8Array> {
  const tl = isUk ? 'en-gb' : 'en-us';
  const ttsspeed = slow ? '0.75' : '1';
  const chunks = splitTextIntoChunks(text, 175);
  const buffers: Buffer[] = [];

  for (const chunk of chunks) {
    const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${tl}&ttsspeed=${ttsspeed}&q=${encodeURIComponent(
      chunk
    )}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      throw new Error(`Fallback TTS HTTP ${res.status}`);
    }
    buffers.push(Buffer.from(await res.arrayBuffer()));
  }

  return Buffer.concat(buffers);
}

export async function GET(request: Request): Promise<Response> {
  const startedAt = performance.now();
  const url = new URL(request.url);
  const rawText = (url.searchParams.get('text') ?? '').replace(/\s+/g, ' ').trim();
  const requestedVoice = url.searchParams.get('voice') ?? 'en-GB-SoniaNeural';
  const speed = url.searchParams.get('speed') === 'slow' ? 'slow' : 'normal';

  if (!rawText) {
    return Response.json({ error: 'Missing text query parameter' }, { status: 400 });
  }

  if (rawText.length > 650) {
    return Response.json({ error: 'Text exceeds 650 characters limit' }, { status: 400 });
  }

  const voice = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : 'en-GB-SoniaNeural';
  const accent = voice.startsWith('en-US') ? 'en-US' : 'en-GB';
  const rate = speed === 'slow' ? '-16%' : '-3%';

  try {
    const tts = new EdgeTTS();
    const result = await tts.generate(rawText, voice, {
      rate,
      outputFormat: 'audio-24khz-96kbitrate-mono-mp3',
      timeout: 5500,
    });

    const audioBytes = new Uint8Array(result.audio);
    metric('tts.synthesized', 1, { outcome: 'success', provider: 'edge_neural', accent });
    metric('tts.duration_ms', performance.now() - startedAt, {
      outcome: 'success',
      provider: 'edge_neural',
    });

    return new Response(audioBytes, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(audioBytes.byteLength),
        'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
        'X-TTS-Provider': 'edge-neural',
        'X-TTS-Voice': voice,
      },
    });
  } catch (edgeErr) {
    console.error('Primary Edge Neural TTS error, failing over to Google Neural:', edgeErr);
    try {
      const fallbackBytes = await synthesizeGoogleNeuralFallback(
        rawText,
        accent === 'en-GB',
        speed === 'slow'
      );
      const body = new Uint8Array(fallbackBytes);

      metric('tts.synthesized', 1, { outcome: 'fallback', provider: 'google_neural', accent });
      metric('tts.duration_ms', performance.now() - startedAt, {
        outcome: 'fallback',
        provider: 'google_neural',
      });

      return new Response(body, {
        status: 200,
        headers: {
          'Content-Type': 'audio/mpeg',
          'Content-Length': String(body.byteLength),
          'Cache-Control': 'public, max-age=3600, s-maxage=3600',
          'X-TTS-Provider': 'google-neural',
        },
      });
    } catch (fallbackErr) {
      console.error('All server TTS providers failed:', fallbackErr);
      metric('tts.synthesized', 1, { outcome: 'error', provider: 'none', accent });
      metric('tts.duration_ms', performance.now() - startedAt, {
        outcome: 'error',
        provider: 'none',
      });
      return Response.json({ error: 'TTS synthesis unavailable' }, { status: 502 });
    }
  }
}
