// Plays every screenshot script through the game rules in Node and prints the resulting state.
import { playShotScript, SHOT_SCRIPTS } from '../game/src/shot-scripts.js';
import { diagnose } from '../game/src/report-diagnosis.js';
for (const name of Object.keys(SHOT_SCRIPTS)) {
  const { hunt } = playShotScript(name);
  const by = (s) => hunt.ledger.entries.filter((e) => e.status === s).map((e) => `${e.d.id}@${e.at.toFixed(1)}`);
  console.log(name, { t: hunt.elapsed.toFixed(2), rung: hunt.tide.rung, clock: hunt.tide.clock.toFixed(2), streak: hunt.streak, score: hunt.score, over: hunt.over, flare: hunt.flare?.entry.d.id, banner: hunt.banner?.text });
  console.log('  found', by('found').join(' '), '\n  lost', by('lost').join(' '), '\n  hidden', by('hidden').join(' '));
  if (hunt.over) console.log(diagnose(hunt));
}
