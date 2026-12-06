/**
 * Long-lived public test streams (Mux, Apple). All use 16:9 ladders like real rooms; a 224x100
 * ladder made the emulator's software decoder keep a stale crop after a quality switch.
 */
export const FIXTURE_TEST_STREAMS = [
  'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8',
  'https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_16x9/bipbop_16x9_variant.m3u8',
] as const;

export const SIMULATED_LATENCY_MS = 400;
