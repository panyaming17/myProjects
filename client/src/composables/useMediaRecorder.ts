import { ref } from 'vue';

export function useMediaRecorder() {
  const state = ref<'idle' | 'requesting' | 'recording' | 'stopped'>('idle');
  const audioBlob = ref<Blob | null>(null);
  const audioUrl = ref<string | null>(null);
  const duration = ref(0);
  const error = ref<string | null>(null);

  let mediaRecorder: MediaRecorder | null = null;
  let stream: MediaStream | null = null;
  let startTime = 0;
  let chunks: BlobPart[] = [];

  async function start(): Promise<void> {
    try {
      error.value = null;
      state.value = 'requesting';

      stream = await navigator.mediaDevices.getUserMedia({
        audio: { sampleRate: 16000, channelCount: 1 },
      });

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';

      mediaRecorder = new MediaRecorder(stream, { mimeType });
      chunks = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        state.value = 'stopped';
        audioBlob.value = new Blob(chunks, { type: mimeType });
        audioUrl.value = URL.createObjectURL(audioBlob.value);
        duration.value = Math.round((Date.now() - startTime) / 1000);

        // Clean up stream
        stream?.getTracks().forEach(t => t.stop());
        stream = null;
      };

      mediaRecorder.start();
      startTime = Date.now();
      state.value = 'recording';
    } catch (err: any) {
      state.value = 'idle';
      if (err.name === 'NotAllowedError') {
        error.value = 'Microphone permission denied. Please allow microphone access in your browser settings.';
      } else {
        error.value = 'Failed to start recording: ' + err.message;
      }
    }
  }

  function stop(): void {
    if (mediaRecorder && state.value === 'recording') {
      mediaRecorder.stop();
    }
  }

  function reset(): void {
    stop();
    state.value = 'idle';
    audioBlob.value = null;
    audioUrl.value = null;
    duration.value = 0;
    error.value = null;
    chunks = [];
  }

  return { state, audioBlob, audioUrl, duration, error, start, stop, reset };
}
