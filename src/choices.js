// The ids are the hexadecimal value of the byte that is sent, as buttons of older versions have them saved

const range = (from, to, label) =>
	Array.from({ length: to - from + 1 }, (_, i) => ({ id: (from + i).toString(16), label: `${label} ${from + i}` }))

const speeds = (max) => {
	const choices = range(1, max, 'Speed')
	choices[0].label += ' (low speed)'
	choices[max - 1].label += ' (high speed)'
	return choices
}

const choices = (labels) => Object.entries(labels).map(([id, label]) => ({ id, label }))

export const CHANNELS = choices({ 31: 'Channel 1', 32: 'Channel 2', 33: 'Channel 3', 34: 'Channel 4' })
export const OUTPUTS = choices({ 31: 'Line & HDMI output', 32: 'PGM output' })
export const POWER = choices({ 31: 'Standby', 32: 'Wake Up' })
export const BACKUP = choices({ 30: 'Start', 31: 'Stop' })
export const MUTE = choices({ 30: 'Audio Unmute', 31: 'Audio Mute' })
export const INPUT_TYPES = choices({
	31: 'Line In',
	32: 'Mic In',
	33: 'HDMI In',
	36: 'IP Audio In',
	37: 'XLR-Line',
	38: 'XLR-Mic',
	39: 'USB Audio',
	'3a': 'Follow',
})
export const OUTPUT_TYPES = choices({ 31: 'ALL', 32: 'Line out + PGM', 33: 'MultiView' })
export const XLR_MODES = choices({ 30: 'Stereo', 31: 'Mono' })
export const XLR_POWER = choices({ 30: 'XLR power left right off', 33: 'XLR power left right ON' })
export const MACROS = choices({ 31: 'Macro 1', 32: 'Macro 2', 33: 'Macro 3' })
export const STREAMS = choices({ 31: 'Stream 1', 32: 'Stream 2', 33: 'Stream 3' })
export const STREAM_ACTIONS = choices({ 1: 'Stop Stream', 2: 'Start Stream' })
export const MOVES = choices({ 53: 'Stop', 55: 'Up', 44: 'Down', '4C': 'Left', 52: 'Right' })
export const ZOOMS = choices({ 53: 'Stop', 49: 'Zoom In', '4F': 'Zoom Out' })
export const VOLUMES = range(0, 125, 'Volume')
export const SOURCES = range(1, 255, 'Source')
export const LAYOUTS = range(1, 18, 'Layout')
export const BACKGROUNDS = range(0, 9, 'Background')
export const OVERLAYS = range(0, 30, 'ID')
export const SCENES = range(0, 30, 'ID')
export const CAMERA_PRESETS = range(1, 9, 'Preset')
export const MOVE_SPEEDS = speeds(24)
export const ZOOM_SPEEDS = speeds(7)
