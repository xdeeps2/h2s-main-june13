/**
 * Browser WebRTC client for the OpenAI Realtime voice companion. The real
 * OPENAI_API_KEY never reaches here — we fetch a short-lived ephemeral token
 * from our own server route, then connect peer-to-peer to OpenAI.
 *
 * Every step is wrapped so that a missing key, denied mic, or network failure
 * rejects cleanly — the caller falls back to the text companion.
 */

export interface RealtimeHandlers {
  onUserTranscript?: (text: string) => void;
  onAssistantDelta?: (delta: string) => void;
  onAssistantDone?: () => void;
  onError?: (err: unknown) => void;
}

export interface RealtimeSession {
  stop: () => void;
}

interface ConnectOptions {
  tokenUrl: string;
  instructions: string;
  handlers: RealtimeHandlers;
}

/** Minimal shape of the Realtime data-channel events we consume. */
interface RealtimeEvent {
  type: string;
  transcript?: string;
  delta?: string;
  error?: unknown;
}

export async function connectRealtime(opts: ConnectOptions): Promise<RealtimeSession> {
  const { tokenUrl, instructions, handlers } = opts;

  // 1. Mint an ephemeral token server-side.
  const tokenRes = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ instructions }),
  });
  if (!tokenRes.ok) throw new Error("voice_unavailable");
  const { token, model } = (await tokenRes.json()) as { token?: string; model?: string };
  if (!token) throw new Error("no_token");

  // 2. Peer connection + audio.
  const pc = new RTCPeerConnection();
  const audioEl = document.createElement("audio");
  audioEl.autoplay = true;
  pc.ontrack = (e) => {
    audioEl.srcObject = e.streams[0];
  };

  const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
  for (const track of mic.getTracks()) pc.addTrack(track, mic);

  // 3. Data channel for events (incl. transcripts).
  const dc = pc.createDataChannel("oai-events");
  dc.onopen = () => {
    dc.send(
      JSON.stringify({
        type: "session.update",
        session: {
          instructions,
          modalities: ["audio", "text"],
          input_audio_transcription: { model: "whisper-1" },
          turn_detection: { type: "server_vad" },
        },
      }),
    );
  };
  dc.onmessage = (e) => {
    try {
      const ev = JSON.parse(e.data) as RealtimeEvent;
      switch (ev.type) {
        case "conversation.item.input_audio_transcription.completed":
          if (ev.transcript) handlers.onUserTranscript?.(ev.transcript);
          break;
        case "response.audio_transcript.delta":
          // Audio is the primary modality — single source of truth for captions,
          // so we ignore response.output_text.delta to avoid double-counting.
          if (ev.delta) handlers.onAssistantDelta?.(ev.delta);
          break;
        case "response.audio_transcript.done":
        case "response.done":
          handlers.onAssistantDone?.();
          break;
        case "error":
          handlers.onError?.(ev.error ?? ev);
          break;
        default:
          break;
      }
    } catch {
      /* ignore malformed event */
    }
  };
  dc.onerror = (e) => handlers.onError?.(e);

  // 4. SDP offer/answer exchange using the ephemeral token.
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);

  const sdpRes = await fetch(`https://api.openai.com/v1/realtime/calls?model=${encodeURIComponent(model || "gpt-realtime")}`, {
    method: "POST",
    body: offer.sdp,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/sdp" },
  });
  if (!sdpRes.ok) throw new Error("sdp_failed");

  const answerText = (await sdpRes.text()).trim();
  let sdp = answerText;
  if (!answerText.startsWith("v=0")) {
    try {
      sdp = JSON.parse(answerText).sdp ?? answerText;
    } catch {
      sdp = answerText;
    }
  }
  await pc.setRemoteDescription({ type: "answer", sdp });

  return {
    stop: () => {
      try {
        dc.close();
      } catch {
        /* noop */
      }
      try {
        pc.close();
      } catch {
        /* noop */
      }
      for (const track of mic.getTracks()) track.stop();
      audioEl.srcObject = null;
    },
  };
}
