import { NextRequest, NextResponse } from 'next/server';

// In-memory cache of incoming recordings received from the Chrome extension
let incomingRecordings: any[] = [];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body || !body.steps || !Array.isArray(body.steps)) {
      return NextResponse.json(
        { error: 'Invalid payload: steps array is required' },
        { status: 400 }
      );
    }

    const recordingSession = {
      id: body.id || 'rec_' + Date.now(),
      title: body.title || 'Chrome Recording',
      steps: body.steps,
      videoUrl: body.videoUrl || null,
      receivedAt: Date.now()
    };

    incomingRecordings.unshift(recordingSession);
    if (incomingRecordings.length > 20) {
      incomingRecordings = incomingRecordings.slice(0, 20);
    }

    return NextResponse.json({
      success: true,
      sessionId: recordingSession.id,
      stepCount: recordingSession.steps.length
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to process recording' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (id) {
    const found = incomingRecordings.find((r) => r.id === id);
    if (!found) {
      return NextResponse.json({ error: 'Recording not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, recording: found });
  }

  return NextResponse.json({
    success: true,
    recordings: incomingRecordings
  });
}
