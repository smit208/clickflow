import { NextRequest, NextResponse } from 'next/server';
import { EdgeTTS } from 'node-edge-tts';
import fs from 'fs';
import path from 'path';
import os from 'os';

// Server-side in-memory audio cache to guarantee instant 0ms responses for repeated queries
const ttsCache = new Map<string, Buffer>();

function cleanSpokenText(text: string): string {
  return text
    .replace(/["“”«»]/g, '')
    .replace(/[_{}[\]()<>]/g, ' ')
    .replace(/\s*-\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitTextIntoSafeChunks(text: string, maxLength = 200): string[] {
  const cleaned = cleanSpokenText(text);
  const sentences = cleaned.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [cleaned];
  const chunks: string[] = [];

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;
    if (trimmed.length <= maxLength) {
      chunks.push(trimmed);
    } else {
      const words = trimmed.split(/\s+/);
      let currentChunk = '';
      for (const word of words) {
        if ((currentChunk + ' ' + word).trim().length <= maxLength) {
          currentChunk = (currentChunk + ' ' + word).trim();
        } else {
          if (currentChunk) chunks.push(currentChunk);
          currentChunk = word;
        }
      }
      if (currentChunk) chunks.push(currentChunk);
    }
  }

  return chunks.length > 0 ? chunks : [cleaned];
}

/**
 * High-Definition Microsoft Edge Neural TTS synthesizer
 * Generates ultra-smooth, natural, flowing human speech.
 */
async function synthesizeWithEdgeTTS(text: string, voiceName: string): Promise<Buffer | null> {
  const tmpFile = path.join(
    os.tmpdir(),
    `edge_tts_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.mp3`
  );

  try {
    const tts = new EdgeTTS({ voice: voiceName });
    await tts.ttsPromise(text, tmpFile);

    if (fs.existsSync(tmpFile)) {
      const buffer = fs.readFileSync(tmpFile);
      try {
        fs.unlinkSync(tmpFile);
      } catch {}
      if (buffer.length > 100) {
        return buffer;
      }
    }
    return null;
  } catch (err) {
    try {
      if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
    } catch {}
    console.warn('EdgeTTS synthesis error, falling back:', err);
    return null;
  }
}

/**
 * Resilient Google Neural TTS fallback
 */
async function synthesizeWithGoogleNeural(text: string, voiceLang: string): Promise<Buffer | null> {
  try {
    const chunks = splitTextIntoSafeChunks(text);
    const targetLang = voiceLang.startsWith('en') ? 'en-US' : voiceLang;

    const chunkPromises = chunks.map(async (chunk) => {
      const trimmed = chunk.trim();
      if (!trimmed) return null;

      const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(
        trimmed
      )}&tl=${encodeURIComponent(targetLang)}&client=gtx`;

      const response = await fetch(ttsUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
        }
      });

      if (!response.ok) return null;
      return Buffer.from(await response.arrayBuffer());
    });

    const resolvedBuffers = await Promise.all(chunkPromises);
    const validBuffers: Buffer[] = [];
    for (const b of resolvedBuffers) {
      if (b && b.length > 0) validBuffers.push(b);
    }

    if (validBuffers.length === 0) return null;
    return Buffer.concat(validBuffers);
  } catch (err) {
    console.warn('Google Neural TTS fallback error:', err);
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawText = (body?.text || '').trim();
    const voiceLang = body?.lang || 'en';
    const requestedVoice = body?.voice || 'en-US-JennyNeural';

    if (!rawText) {
      return NextResponse.json({ error: 'Text parameter is required' }, { status: 400 });
    }

    const cleanedText = cleanSpokenText(rawText);
    const cacheKey = `${requestedVoice}_${cleanedText}`;

    if (ttsCache.has(cacheKey)) {
      const cachedBuffer = ttsCache.get(cacheKey)!;
      return new Response(new Uint8Array(cachedBuffer), {
        headers: {
          'Content-Type': 'audio/mpeg',
          'Content-Length': cachedBuffer.length.toString(),
          'Cache-Control': 'public, max-age=86400, immutable'
        }
      });
    }

    // 1. OpenAI TTS integration if OPENAI_API_KEY is configured
    if (process.env.OPENAI_API_KEY) {
      try {
        const openAiRes = await fetch('https://api.openai.com/v1/audio/speech', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: 'tts-1',
            input: cleanedText,
            voice: body?.voice || 'alloy'
          })
        });

        if (openAiRes.ok) {
          const arrayBuf = await openAiRes.arrayBuffer();
          const buffer = Buffer.from(arrayBuf);
          ttsCache.set(cacheKey, buffer);
          return new Response(new Uint8Array(buffer), {
            headers: {
              'Content-Type': 'audio/mpeg',
              'Content-Length': buffer.length.toString(),
              'Cache-Control': 'public, max-age=86400, immutable'
            }
          });
        }
      } catch (openAiErr) {
        console.warn('OpenAI TTS failed, proceeding to Neural Edge TTS:', openAiErr);
      }
    }

    // 2. High-Definition Microsoft Edge Neural TTS (Butter-Smooth Human Prosody)
    let audioBuffer = await synthesizeWithEdgeTTS(cleanedText, requestedVoice);

    // 3. Fallback to Google Neural TTS if Edge TTS was unavailable
    if (!audioBuffer) {
      audioBuffer = await synthesizeWithGoogleNeural(cleanedText, voiceLang);
    }

    if (!audioBuffer || audioBuffer.length === 0) {
      return NextResponse.json({ error: 'No audio synthesized' }, { status: 500 });
    }

    // Bound in-memory cache to 200 items
    if (ttsCache.size > 200) {
      const oldestKey = ttsCache.keys().next().value;
      if (oldestKey) ttsCache.delete(oldestKey);
    }
    ttsCache.set(cacheKey, audioBuffer);

    return new Response(new Uint8Array(audioBuffer), {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.length.toString(),
        'Cache-Control': 'public, max-age=86400, immutable'
      }
    });
  } catch (error: any) {
    console.error('TTS Route Error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to synthesize speech audio' },
      { status: 500 }
    );
  }
}
