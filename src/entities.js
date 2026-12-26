// Finds the sensors on the chosen devices. Anything set by hand in the config wins.
const PHONE = {
  steps: ['health_steps', 'health_connect_daily_steps'], distance: ['walking_running_distance', 'health_connect_daily_distance'], floors: ['flights_climbed', 'health_connect_daily_floors'],
  active_energy: ['active_energy', 'health_connect_total_active_calories_burned', 'health_connect_active_calories_burned'], move_goal: ['move_goal'], exercise: ['exercise_time'], exercise_goal: ['exercise_goal'], stand: ['stand_hours'], stand_goal: ['stand_goal'],
  heart_rate: ['heart_rate', 'health_connect_heart_rate'], resting_heart_rate: ['resting_heart_rate', 'health_connect_resting_heart_rate'], heart_rate_variability: ['heart_rate_variability', 'health_connect_heart_rate_variability'], vo2_max: ['vo2_max', 'health_connect_vo2_max'],
  oxygen: ['blood_oxygen', 'health_connect_oxygen_saturation'], respiratory_rate: ['respiratory_rate', 'health_connect_respiratory_rate'],
  sleep: ['sleep_duration', 'health_connect_sleep_duration'], sleep_deep: ['deep_sleep', 'health_connect_sleep_deep_duration'], sleep_rem: ['rem_sleep', 'health_connect_sleep_rem_duration'], sleep_light: ['core_sleep', 'health_connect_sleep_light_duration'], sleep_awake: ['awake', 'health_connect_sleep_awake_duration'],
  weight: ['weight', 'health_connect_weight'], phone_battery: ['battery_level'], phone_battery_state: ['battery_state'], network: ['connection_type', 'network_type'], watch_battery: ['watch_battery_level'], watch_battery_state: ['watch_battery_state'], address: ['geocoded_location']
};
const BRUSH = { brush_state: 'toothbrush_state', brush_pressure: 'pressure', brush_mode: 'mode' };
export const FIELDS = [...Object.keys(PHONE).filter(k => k !== 'address'), 'brush_state', 'brush_time', 'brush_pressure', 'brush_mode', 'brush_battery'];

const onDevice = (hass, id) => id ? Object.values(hass.entities || {}).filter(e => e.device_id === id && e.entity_id.startsWith('sensor.')) : [];
// "sensor.pats_phone_heart_rate" must not match "resting_heart_rate", so the longest known name wins.
const NAMES = Object.entries(PHONE).flatMap(([field, names]) => names.map(n => [n, field])).sort((a, b) => b[0].length - a[0].length);
const fieldOf = id => NAMES.find(([n]) => id.endsWith('_' + n) || id === 'sensor.' + n);

export function findEntities(hass, config) {
  const found = {}, rank = {};
  for (const e of onDevice(hass, config.phone)) { const hit = fieldOf(e.entity_id); if (!hit) continue; const r = PHONE[hit[1]].indexOf(hit[0]); if (!(hit[1] in found) || r < rank[hit[1]]) { found[hit[1]] = e.entity_id; rank[hit[1]] = r; } }
  for (const e of onDevice(hass, config.watch)) { if (/_battery_level$/.test(e.entity_id)) found.watch_battery = e.entity_id; if (/_battery_state$/.test(e.entity_id)) found.watch_battery_state = e.entity_id; }
  for (const e of onDevice(hass, config.toothbrush)) {
    for (const f in BRUSH) if (e.translation_key === BRUSH[f]) found[f] = e.entity_id;
    const cls = hass.states[e.entity_id]?.attributes.device_class; if (cls === 'duration') found.brush_time = e.entity_id; if (cls === 'battery') found.brush_battery = e.entity_id;
  }
  for (const f of FIELDS) if (config[f]) found[f] = config[f];
  return found;
}
// A sensible first config: the phone that shares the most health sensors.
export function guessConfig(hass) {
  const score = {};
  for (const e of Object.values(hass?.entities || {})) if (e.platform === 'mobile_app' && e.device_id && e.entity_id.startsWith('sensor.')) { const hit = fieldOf(e.entity_id); if (hit) score[e.device_id] = (score[e.device_id] || 0) + (/battery|connection|network|geocoded/.test(hit[0]) ? 1 : 10); }
  const phone = Object.keys(score).sort((a, b) => score[b] - score[a])[0]; if (!phone) return {};
  const trackers = Object.values(hass.entities).filter(e => e.device_id === phone && e.entity_id.startsWith('device_tracker.')).map(e => e.entity_id);
  const person = Object.values(hass.states).find(s => s.entity_id.startsWith('person.') && (s.attributes.device_trackers || []).some(t => trackers.includes(t)))?.entity_id;
  return person ? { phone, person } : { phone };
}
export const isHealthSensor = (hass, id) => { const e = hass.entities?.[id], hit = e?.platform === 'mobile_app' && fieldOf(id); return hit && !/battery|connection|network|geocoded/.test(hit[0]) ? e.device_id : null; };
