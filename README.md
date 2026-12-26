![Particle Body Card: your sleep, pulse, steps and brushing, built from 2,600 living particles in Home Assistant](docs/hero.png)

# Particle Body Card

[![HACS custom](https://img.shields.io/badge/HACS-custom-7de8cd)](https://hacs.xyz) [![Release](https://img.shields.io/github/v/release/chrisdrag87/particle-body-card?color=4fe8ff)](https://github.com/chrisdrag87/particle-body-card/releases) [![Validate](https://github.com/chrisdrag87/particle-body-card/actions/workflows/validate.yml/badge.svg)](https://github.com/chrisdrag87/particle-body-card/actions/workflows/validate.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-ffd21f)](LICENSE)

A dashboard card for Home Assistant that shows your body as 2,600 particles. Touch a number, and the particles fly apart and rebuild themselves as the thing it measures: a heart that beats at your own pulse, a tower for every day of steps, a moon that fills with your sleep, or a 3D mouth that guides you while you brush.

<p align="center"><img src="docs/tour.gif" width="300" alt="The particles turn from a body into a heart, towers, a moon and rings"></p>

**Contents:** [Install](#install) · [What you need](#what-you-need) · [The views](#the-views) · [The brushing guide](#the-brushing-guide) · [Settings](#settings) · [Examples](#examples) · [Troubleshooting](#troubleshooting) · [Privacy](#privacy) · [Development](#development)

## Install

### With HACS

[![Open this repository in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=chrisdrag87&repository=particle-body-card&category=plugin)

1. Press the button above. Or open HACS, choose **Custom repositories** in the three-dot menu, and add `https://github.com/chrisdrag87/particle-body-card` with the type **Dashboard**.
2. Download **Particle Body Card**, and reload the page.
3. Edit a dashboard, press **Add card** and search for **Particle Body Card**.
4. Choose your phone. The card finds the health sensors by itself.

### By hand

1. Download [`dist/particle-body-card.js`](https://github.com/chrisdrag87/particle-body-card/raw/main/dist/particle-body-card.js) into `config/www/`.
2. Add `/local/particle-body-card.js` as a dashboard resource of the type **JavaScript module**.
3. Reload the page.

## What you need

The card reads sensors that are already in Home Assistant. A view without a sensor is left out, so it works with only a phone, and grows with what you add.

| You have | Do this |
|---|---|
| **iPhone, with or without Apple Watch** | Turn on the Apple Health sensors in the Home Assistant app, in the list of sensors in the app settings |
| **Android** | Turn on the Health Connect sensors in the Home Assistant app |
| **Apple Watch battery** | Open Home Assistant on the watch, go to its settings, then **Sensors**, and turn on the battery. Then choose the watch in the card |
| **Garmin, Fitbit, Withings, Oura and others** | Open **Choose sensors yourself** in the card settings and pick them one by one |
| **Oral-B toothbrush** | Set up the [Oral-B integration](https://www.home-assistant.io/integrations/oralb/), then choose the toothbrush in the card |

## The views

![All the views side by side](docs/views.png)

| View | What the particles become | Below it |
|---|---|---|
| **Whole body** | A body, with every number where it belongs | |
| **Sleep** | A moon that is full after eight hours | Sleep stages, and seven nights |
| **Brushing** | Upper and lower jaw in 3D | Mornings and evenings for a week |
| **Heart** | A heart that beats at your own pulse | Today's curve |
| **Oxygen** | Lungs that breathe | |
| **Activity** | Three rings: move, exercise and stand | |
| **Watch** | A watch that shows the time | |
| **Weight** | A scale with a needle | The trend for two months |
| **Phone** | A phone that fills with its battery level | |
| **Steps** | Seven towers, one for each day | The number for each day |
| **Location** | A house, lit when you are home | A map, if you turn it on |

![The body as a man and as a woman](docs/figures.png)

Choose the figure in the settings. **Touch the body** to push the particles aside. **Drag sideways** in any other view to turn the model.

## The brushing guide

<p align="center"><img src="docs/guide.gif" width="300" alt="The guide moves from tooth to tooth while the timer counts to two minutes"></p>

Start your toothbrush while the card is open, and the guide appears by itself. The lit tooth is the one to brush now, and the next three blink softly. You get about four seconds for each tooth, and the whole mouth in two minutes.

![Ready, brushing, about to switch, and finished](docs/guide.png)

1. **Lift the brush.** The card says where to start: upper left, at the very back.
2. **Follow the light.** The picture works like a mirror, so left on the screen is your own left. You go across the top, move down on the right, and come back along the bottom.
3. **Watch the colour.** If you press too hard, the number turns red, and so does the tooth.
4. **Pause if you need to.** The guide carries on where you stopped.

> [!NOTE]
> The toothbrush tells Home Assistant how long you have brushed and how hard you press. It does not tell where in your mouth it is. That is why the card leads and you follow. If you brush in another order, the red teeth show *when* you pressed too hard, not where.

Do you not want the card to jump to the guide? Turn off **Open the brushing guide when I start brushing** in the settings.

## Settings

Everything can be set in the card editor. These are the names in YAML:

| Name | Default | What it does |
|---|---|---|
| `phone` | | The device with your health sensors |
| `watch` | | Your watch, if it is a device of its own |
| `toothbrush` | | Your Oral-B toothbrush |
| `person` | | Shows if you are home, and since when |
| `figure` | `man` | The body: `man` or `woman` |
| `hide` | `[]` | Views to leave out: `sleep`, `teeth`, `heart`, `oxygen`, `activity`, `watch`, `weight`, `phone`, `steps`, `home` |
| `show_map` | `false` | Shows a map under the house |
| `map_card` | | The configuration of another map card to use instead |
| `brush_guide` | `true` | Opens the guide when you start brushing |
| `language` | `auto` | `auto`, `en` or `nb` |
| `height` | | Height in pixels. Follows the dashboard if left out |
| `particles` | `2600` | From 800 to 4000. Lower it on an old tablet |
| `flat` | `false` | Square corners, for use in a pop-up |

<details>
<summary><b>Choose single sensors yourself</b></summary>

<br>A sensor you name here wins over the one the card finds.

| Group | Names |
|---|---|
| Steps | `steps`, `distance`, `floors` |
| Activity | `active_energy`, `move_goal`, `exercise`, `exercise_goal`, `stand`, `stand_goal` |
| Heart | `heart_rate`, `resting_heart_rate`, `heart_rate_variability`, `vo2_max` |
| Breathing | `oxygen`, `respiratory_rate` |
| Sleep | `sleep`, `sleep_deep`, `sleep_rem`, `sleep_light`, `sleep_awake` |
| Body | `weight` |
| Phone and watch | `phone_battery`, `phone_battery_state`, `network`, `watch_battery`, `watch_battery_state` |
| Toothbrush | `brush_state`, `brush_time`, `brush_pressure`, `brush_mode`, `brush_battery` |

Sleep can be in minutes, hours or seconds, and distance in metres, kilometres or miles. The card reads the unit from the sensor. Without a goal, the rings use 500 kcal, 30 minutes and 12 hours.

</details>

## Examples

The editor writes this for you when you choose a phone:

```yaml
type: custom:particle-body-card
phone: 0123456789abcdef0123456789abcdef
person: person.alex
```

A body scale from another integration, and no phone battery:

```yaml
type: custom:particle-body-card
phone: 0123456789abcdef0123456789abcdef
weight: sensor.bathroom_scale_weight
hide: [phone]
```

Only sensors you choose, for example from Garmin or Fitbit:

```yaml
type: custom:particle-body-card
steps: sensor.my_watch_steps
heart_rate: sensor.my_watch_heart_rate
sleep: sensor.my_watch_sleep_duration
active_energy: sensor.my_watch_active_calories
move_goal: input_number.move_goal
```

Two people side by side: add one card for each, with their own phone and figure. The card needs a height of about 600 pixels to look its best.

## Troubleshooting

<details><summary><b>The card says "Choose your phone in the card settings"</b></summary>

<br>It found no health sensors. Check that the sensors are turned on in the Home Assistant app, and that they have a value in Home Assistant. New sensors can take a few minutes to arrive.
</details>

<details><summary><b>A view is missing</b></summary>

<br>A view is only shown when its main sensor exists: `sleep`, `brush_time`, `heart_rate`, `oxygen`, `active_energy`, `watch_battery`, `weight`, `phone_battery`, `steps`, or `person` for the location. If you have changed the entity ID of a sensor, choose it under **Choose sensors yourself**.
</details>

<details><summary><b>The curves and towers are empty</b></summary>

<br>They come from the history in Home Assistant. A new sensor starts with an empty week. If you leave sensors out of the recorder, the card cannot show their past.
</details>

<details><summary><b>The brushing guide does not start</b></summary>

<br>Home Assistant must hear the brush over Bluetooth from the bathroom. Watch the toothbrush in Home Assistant while you brush: its state should turn to running. If it does not, you may need a Bluetooth proxy closer to it, or close the Oral-B app, which can hold the connection.
</details>

<details><summary><b>The animation stutters</b></summary>

<br>Set `particles` to 1500 or lower.
</details>

<details><summary><b>I still see the old version after an update</b></summary>

<br>Clear the frontend cache in the settings of the Home Assistant app, or reload the page with Ctrl+F5 on a computer.
</details>

Still stuck? [Open an issue](https://github.com/chrisdrag87/particle-body-card/issues) and tell what you expected and what happened. Check your screenshots for private information first.

## Privacy

The card runs in your own browser and talks only to your own Home Assistant. It has no tracking and loads nothing from the internet, except map tiles if you turn the map on.

It is made for fun and motivation. It is not a medical device.

## Development

```bash
npm install
npm run build          # writes dist/particle-body-card.js
python3 test/test.py   # needs Playwright with Chromium
```

There are no libraries in the card: it is plain JavaScript and one canvas. [CONTRIBUTING.md](CONTRIBUTING.md) explains how it is put together, how to add a language and how to add a view.

## Credits

Made by [chrisdrag87](https://github.com/chrisdrag87) together with Claude. MIT license. The card includes subsets of the typefaces Saira and Big Shoulders, under the [SIL Open Font License](src/fonts/OFL.txt).

This project is not connected to Apple, Google, Oral-B or Home Assistant.
