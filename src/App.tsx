import { useEffect, useState } from 'react';
import { GearButton } from './components/GearButton';
import { SettingsModal } from './components/SettingsModal';
import type { KanjiData } from './data/kanjiData';
import { PARTNER_MAP, type PartnerId } from './data/partners';
import { pickOmakase } from './lib/pick';
import { configureSound } from './lib/sound';
import { configureSpeech } from './lib/speech';
import { storage, type Settings, type WorldItem } from './lib/storage';
import { HomeScreen } from './screens/HomeScreen';
import { PracticeScreen } from './screens/PracticeScreen';
import { StrokeCheckScreen } from './screens/StrokeCheckScreen';
import { WorldScreen } from './screens/WorldScreen';

type Screen = { name: 'home' } | { name: 'practice'; chars: string[]; id: number } | { name: 'world'; newCount: number };

const CHECK_MODE = new URLSearchParams(window.location.search).has('check');

export default function App() {
  const [settings, setSettings] = useState<Settings>(storage.loadSettings);
  const [partnerId, setPartnerId] = useState<PartnerId>(storage.loadPartner);
  const [world, setWorld] = useState<WorldItem[]>(storage.loadWorld);
  const [stats, setStats] = useState<Record<string, number>>(storage.loadStats);
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [earnedThisSet, setEarnedThisSet] = useState(0);

  const partner = PARTNER_MAP[partnerId] ?? PARTNER_MAP.train;

  useEffect(() => {
    configureSound({ enabled: settings.sound, calm: settings.calm });
    configureSpeech(settings.voice);
    storage.saveSettings(settings);
  }, [settings]);

  const choosePartner = (id: PartnerId) => {
    setPartnerId(id);
    storage.savePartner(id);
  };

  const start = (chars: string[]) => {
    setEarnedThisSet(0);
    setScreen({ name: 'practice', chars, id: Date.now() });
  };

  // 1文字クリアごとにすぐ保存（途中でやめても ごほうびは のこる）
  const earn = (k: KanjiData) => {
    setEarnedThisSet((n) => n + 1);
    setWorld((w) => {
      const next = [...w, { rewardId: k.rewardId, kanji: k.char, at: Date.now() }];
      storage.saveWorld(next);
      return next;
    });
    setStats((s) => {
      const next = { ...s, [k.char]: (s[k.char] ?? 0) + 1 };
      storage.saveStats(next);
      return next;
    });
  };

  const omakase = () => start(pickOmakase(stats));

  if (CHECK_MODE) return <StrokeCheckScreen />;

  return (
    <div className={`relative h-full w-full ${settings.calm ? 'calm' : ''}`}>
      {screen.name === 'home' && (
        <HomeScreen
          partner={partner}
          onPartner={choosePartner}
          onStart={start}
          onWorld={() => setScreen({ name: 'world', newCount: 0 })}
          stats={stats}
          worldCount={world.length}
        />
      )}
      {screen.name === 'practice' && (
        <PracticeScreen
          key={screen.id}
          chars={screen.chars}
          partner={partner}
          settings={settings}
          onEarn={earn}
          onFinish={() => setScreen({ name: 'world', newCount: earnedThisSet })}
          onHome={() => setScreen({ name: 'home' })}
        />
      )}
      {screen.name === 'world' && (
        <WorldScreen items={world} newCount={screen.newCount} onHome={() => setScreen({ name: 'home' })} onAgain={omakase} />
      )}

      <GearButton onOpen={() => setSettingsOpen(true)} />
      {settingsOpen && (
        <SettingsModal
          settings={settings}
          onChange={setSettings}
          onClose={() => setSettingsOpen(false)}
          onHome={
            screen.name === 'home'
              ? undefined
              : () => {
                  setSettingsOpen(false);
                  setScreen({ name: 'home' });
                }
          }
        />
      )}
    </div>
  );
}
