(() => {
  'use strict';

  const settings = {sound:true, voice:true, voiceId:'', delivery:'playful'};
  const recent = new Map();
  const active = new Set();
  const mixLevel = .52;
  let context, effects, noiseBuffer;
  // iPadOS can identify as a Mac in desktop browsing mode. A reusable media
  // element avoids relying exclusively on a potentially interrupted Web Audio
  // context. The WAVs are offline renders of the very same effects below.
  const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let media, mediaSerial = 0, mediaVolume = 1, audioState = 'idle', pendingCue;
  let voiceRequest, voiceTimer;
  let speaking = false;

  function updateMix() {
    if (media) {
      try { media.volume = settings.sound ? mediaVolume * (speaking ? .32 : 1) : 0; } catch {}
    }
    if (!effects) return;
    const now = context.currentTime;
    const level = settings.sound ? mixLevel * (speaking ? .32 : 1) : 0;
    effects.gain.cancelScheduledValues(now);
    if (!settings.sound) effects.gain.setValueAtTime(0, now);
    else effects.gain.setTargetAtTime(level, now, .018);
  }

  function stopEffects() {
    mediaSerial++;
    pendingCue = null;
    if (media) { try { media.pause(); } catch {} }
    for (const source of active) {
      try { source.stop(); } catch {}
    }
    recent.clear();
  }

  function configure(next = {}) {
    if (typeof next.voiceId === 'string') settings.voiceId=next.voiceId;
    if (['playful','soft','plain'].includes(next.delivery)) settings.delivery=next.delivery;
    if (typeof next.sound === 'boolean') settings.sound = next.sound;
    if (typeof next.voice === 'boolean' && settings.voice !== next.voice) {
      settings.voice = next.voice;
      if (!settings.voice) stopVoice();
    }
    updateMix();
    if (!settings.sound) stopEffects();
  }

  function unlockWebAudio() {
    if (!settings.sound) return false;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    try {
      if (!context || context.state === 'closed') {
        context = new AudioContext();
        noiseBuffer = null;
        effects = context.createGain();
        effects.gain.value = mixLevel * (speaking ? .32 : 1);
        effects.connect(context.destination);
      }
      if (context.state !== 'running') {
        // Retry directly from each trusted input. Do not treat a pending resume
        // as an unlocked context or schedule cues on its stopped clock.
        const current = context;
        Promise.resolve(current.resume()).then(() => {
          if (current !== context || current.state !== 'running') return;
          const next = pendingCue;
          pendingCue = null;
          if (next && settings.sound && performance.now() - next.at < 1200) scheduleCue(next.kind,next.options);
        }).catch(() => { if (current === context && current.state !== 'running') audioState = 'blocked'; });
      }
      return true;
    } catch { return false; }
  }

  function unlock() {
    // Do not create a competing AudioContext simply by tapping the screen on
    // iPadOS. Its first real effect is played synchronously by the media path.
    if (appleMobile && typeof Audio === 'function') return settings.sound;
    return unlockWebAudio();
  }

  function connectSource(source, nodes, output) {
    let input = source;
    for (const node of nodes) {
      input.connect(node);
      input = node;
    }
    input.connect(output);
    active.add(source);
    source.onended = () => {
      active.delete(source);
      source.disconnect();
      for (const node of nodes) node.disconnect();
    };
  }

  function tone(output, time, frequency, length, {
    type = 'sine', level = .21, end = frequency, attack = .01, floor = .0001
  } = {}) {
    const source = context.createOscillator();
    const envelope = context.createGain();
    source.type = type;
    source.frequency.setValueAtTime(frequency,time);
    if (end !== frequency) source.frequency.exponentialRampToValueAtTime(end,time+length);
    envelope.gain.setValueAtTime(floor,time);
    envelope.gain.exponentialRampToValueAtTime(level,time+attack);
    envelope.gain.exponentialRampToValueAtTime(floor,time+length);
    connectSource(source,[envelope],output);
    source.start(time);
    source.stop(time+length+.01);
  }

  function texture(output, time, length, low, high, level, attack = .025) {
    if (!noiseBuffer) {
      noiseBuffer = context.createBuffer(1,context.sampleRate * 2,context.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const source = context.createBufferSource();
    const lowpass = context.createBiquadFilter();
    const highpass = context.createBiquadFilter();
    const envelope = context.createGain();
    source.buffer = noiseBuffer;
    lowpass.type = 'lowpass';
    lowpass.frequency.value = high;
    highpass.type = 'highpass';
    highpass.frequency.value = low;
    envelope.gain.setValueAtTime(.0001,time);
    envelope.gain.exponentialRampToValueAtTime(level,time+attack);
    envelope.gain.exponentialRampToValueAtTime(.0001,time+length);
    connectSource(source,[highpass,lowpass,envelope],output);
    source.start(time,Math.random() * (noiseBuffer.duration-length),length);
  }

  // Isolated sound cues also keep the listening activities usable without a sample file.
  const sounds = {
    good(t,n) { n(630,.17); n(910,.23,.08,{level:.16}); },
    gentle(t,n) { n(430,.29,0,{end:325,attack:.023,level:.16}); },
    pop(t,n) { t(.091,180,2100,.26,0,.004); n(320,.11,0,{end:143,level:.16}); },
    finish(t,n) { n(510,.33); n(765,.29,.10,{level:.16}); n(1020,.43,.18,{level:.14}); },
    tap(t,n) { n(585,.088,0,{end:450,level:.10,attack:.005}); },
    place(t,n) { t(.098,160,1300,.17,0,.008); n(350,.13,.019,{end:260,level:.18}); },
    bubble(t,n) { n(420,.14,0,{end:740,level:.17}); t(.055,480,1900,.17,.066,.007); },
    slide(t,n) { t(.22,200,1400,.17,0,.053); n(320,.20,0,{end:425,level:.07,attack:.043}); },
    rain(t) {
      t(.62,350,2600,.15,0,.062);
      t(.056,1100,4600,.29,.07,.005);
      t(.049,900,3300,.24,.24,.004);
      t(.057,1300,4700,.25,.39,.005);
    },
    waves(t) { t(1.13,85,440,.66,0,.40); t(.48,315,1900,.23,.41,.19); },
    wind(t) { t(.89,145,980,.32,0,.32); t(.56,470,1700,.12,.13,.23); },
    shaker(t) { t(.17,900,4900,.58,0,.018); t(.19,740,4100,.55,.192,.025); },
    drum(t,n) { n(150,.32,0,{end:50,level:.41,attack:.006}); t(.09,180,1850,.22,0,.005); },
    bird(t,n) {
      n(1110,.102,0,{end:1715,level:.21});
      n(1550,.12,.109,{end:1210,level:.20});
      n(1320,.19,.28,{end:1920,level:.18});
    },
    bell(t,n) { n(770,.72); n(1344,.53,0,{level:.085}); n(2320,.26,0,{level:.046}); },
    piano(t,n) { n(330,.57,0,{type:'triangle',level:.25}); n(661,.31,0,{level:.08}); n(998,.18,0,{level:.06}); },
    flute(t,n) { n(587,.68,0,{end:596,level:.24,attack:.12}); n(1175,.45,.02,{attack:.097,level:.039}); t(.41,980,2200,.065,0,.07); },
    xylophone(t,n) { n(698,.29,0,{level:.26,attack:.004}); n(1930,.13,0,{level:.10,attack:.005}); }
  };

  function scheduleCue(kind, options = {}) {
    const now = context.currentTime;
    if (now - (recent.get(kind) ?? -1) < .066) return true;
    const output = context.createGain();
    output.gain.value = Number.isFinite(options.volume) ? Math.max(0,Math.min(1,options.volume)) : 1;
    output.connect(effects);
    recent.set(kind,now);

    try {
      sounds[kind](
        (length,low,high,level,delay = 0,attack) => texture(output,now+delay,length,low,high,level,attack),
        (frequency,length,delay = 0,options) => tone(output,now+delay,frequency,length,options)
      );
      audioState = 'playing';
      return true;
    } catch { return false; }
    finally {
      window.setTimeout(() => output.disconnect(),1600);
    }
  }

  function playWebAudio(kind, options) {
    if (!unlockWebAudio()) return false;
    if (context.state !== 'running') {
      pendingCue = {kind, options, at:performance.now()};
      audioState = 'pending';
      return true;
    }
    return scheduleCue(kind, options);
  }

  function playMedia(kind, options) {
    try {
      if (!media) { media = new Audio(); media.preload = 'auto'; media.crossOrigin = 'anonymous'; }
      pendingCue = null;
      const serial = ++mediaSerial;
      media.pause();
      media.src = `assets/audio/${kind}.wav`;
      // Samples already include the normal master gain; volume is only a
      // secondary adjustment. iOS may manage the hardware volume itself.
      mediaVolume = Number.isFinite(options.volume) ? Math.max(0,Math.min(1,options.volume)) : 1;
      try { media.volume = mediaVolume * (speaking ? .32 : 1); } catch {}
      audioState = 'pending';
      Promise.resolve(media.play()).then(() => {
        if (serial === mediaSerial && settings.sound) audioState = 'playing';
      }).catch(() => {
        if (serial !== mediaSerial || !settings.sound) return;
        audioState = 'blocked';
        playWebAudio(kind,options);
      });
      return true;
    } catch { return false; }
  }

  function play(kind, options = {}) {
    if (!settings.sound || !Object.prototype.hasOwnProperty.call(sounds,kind)) return false;
    if (appleMobile && typeof Audio === 'function' && playMedia(kind,options)) return true;
    return playWebAudio(kind,options);
  }

  function markSpeaking(value) {
    if (speaking === value) return;
    speaking = value;
    updateMix();
    window.dispatchEvent(new CustomEvent('stella:voice',{detail:{speaking}}));
  }

  function clearVoiceRequest() {
    window.clearTimeout(voiceTimer);
    voiceRequest = null;
  }

  function stopVoice() {
    const hadVoice = !!voiceRequest || speaking;
    clearVoiceRequest();
    try { window.StellaNative?.stopSpeaking?.(); } catch {}
    try {
      const synth = window.speechSynthesis;
      if (hadVoice || synth?.speaking || synth?.pending) synth?.cancel();
    } catch {}
    markSpeaking(false);
  }

  const voiceKey = v => v.voiceURI || v.name || '';
  const language = v => v.lang.toLowerCase().replace('_','-');
  function portugueseVoices(synth) {
    const quality = voice => {
      const name = voice.name || '';
      return (language(voice)==='pt-br' ? 100 : 0) +
        (/premium|neural|natural/i.test(name) ? 20 : /enhanced|aprimorad|melhorad/i.test(name) ? 12 : 0) +
        (voice.default ? 2 : 0);
    };
    return synth.getVoices().filter(v => v.localService!==false && language(v).split('-')[0]==='pt')
      .sort((a,b) => quality(b)-quality(a));
  }

  function voiceOptions() {
    try {
      return portugueseVoices(window.speechSynthesis).filter(v=>voiceKey(v))
        .map(v=>({id:voiceKey(v),label:(v.name || 'Português')+' · '+v.lang}));
    } catch { return []; }
  }

  function localPortugueseVoice(synth) {
    const available=portugueseVoices(synth);
    return (settings.voiceId && available.find(v=>voiceKey(v)===settings.voiceId)) || available[0];
  }

  // Keep the original voice recognisable. Small shifts in tempo and pitch
  // separate an invitation, a clue and a celebration without chopping up words.
  function delivery(message, mood) {
    const soft = settings.delivery==='soft';
    if(settings.delivery==='plain')return {rate:.94,pitch:1};
    const contour = mood==='hint' ? [-.06,-.04] :
      mood==='count' ? [-.04,.01] :
      mood==='cheer' ? [.05,.06] :
      message.endsWith('?') ? [-.015,.055] :
      mood==='story' ? [-.025,0] :
      message.endsWith('!') ? [.02,.025] : [0,0];
    return {
      rate:(soft ? .84 : .92)+contour[0],
      pitch:(soft?1.01:1.07)+contour[1]*(soft ? .55 : 1)
    };
  }

  function voiceAvailable() {
    if (nativeVoice()) return true;
    try {
      const synth = window.speechSynthesis;
      return !!synth && !!window.SpeechSynthesisUtterance &&
        (!!localPortugueseVoice(synth) || (appleMobile && synth.getVoices().length === 0));
    } catch { return false; }
  }

  function nativeVoice() {
    try {
      const native = window.StellaNative;
      if (native?.speak && (!native.isReady || native.isReady())) return native;
    } catch {}
  }

  function speak(text, nextSettings = settings, force = false, mood = '') {
    const message = String(text || '');
    if ((!nextSettings.voice && !force) || !message.trim()) return false;
    stopVoice();
    const timeLimit = Math.max(2800,message.length * 115 + 1600);
    const native = nativeVoice();
    if (native) {
      try {
        if (native.speak(message) !== false) {
          // The native bridge accepts a request without a completion callback.
          voiceTimer = window.setTimeout(() => markSpeaking(false),timeLimit);
          markSpeaking(true);
          return true;
        }
      } catch {}
    }

    try {
      const synth = window.speechSynthesis;
      if (!synth || !window.SpeechSynthesisUtterance) return false;
      const voice = localPortugueseVoice(synth);
      // Some WebKit sessions do not enumerate the installed voices until the
      // first speech request. Let the OS select pt-BR for that first request;
      // do not explicitly select a known remote or non-Portuguese voice.
      if (!voice && !(appleMobile && synth.getVoices().length === 0)) return false;
      const line = new window.SpeechSynthesisUtterance(message);
      if (voice) line.voice = voice;
      line.lang = voice?.lang || 'pt-BR';
      const style = delivery(message,mood);
      line.rate = style.rate;
      line.pitch = style.pitch;
      line.volume = .94;
      const finish = () => {
        if (voiceRequest !== line) return;
        clearVoiceRequest();
        markSpeaking(false);
      };
      const expire = () => {
        if (voiceRequest === line) stopVoice();
      };
      line.onend = finish;
      line.onerror = finish;
      line.onstart = () => {
        if (voiceRequest !== line || speaking) return;
        window.clearTimeout(voiceTimer);
        voiceTimer = window.setTimeout(expire,timeLimit);
        markSpeaking(true);
      };
      voiceRequest = line;
      voiceTimer = window.setTimeout(expire,3000);
      if (synth.paused && typeof synth.resume === 'function') synth.resume();
      synth.speak(line);
      return true;
    } catch {
      stopVoice();
      return false;
    }
  }

  function status() {
    return {mode:appleMobile ? 'media' : 'web-audio', audio:settings.sound ? audioState : 'muted',
      context:context?.state || 'not-created', delivery:settings.delivery, voiceAvailable:voiceAvailable(), speaking};
  }
  window.STELLA_AUDIO = {configure,unlock,play,speak,stopVoice,voiceAvailable,voiceOptions,status};
})();
