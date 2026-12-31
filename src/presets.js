import { ICONS } from './icons.js'

const CAMERA_STOP = '53'
const CHANNELS = [1, 2, 3, 4]
/** The digits 1 to 4 are sent as text, so their ids are 31 to 34 */
const digit = (number) => `3${number}`
const hex = (number) => number.toString(16)
const count = (length) => Array.from({ length }, (_, i) => i + 1)

const VOLUMES = { 25: '19', 50: '32', 75: '4b', 100: '64', Max: '7d' }
const volumes = (name, actionId, channel) =>
	Object.entries(VOLUMES).map(([volume, id]) => [`${name} Volume ${volume}`, actionId, digit(channel), id])

const MOVES = { UP: '55', DOWN: '44', LEFT: '4C', RIGHT: '52' }
const ZOOMS = { IN: '49', OUT: '4F' }

/** Name, action and its options; the name without spaces is also the name of the icon */
const SECTIONS = {
	System: [
		['Standby', 'PowerMode', '31'],
		['Wake up', 'PowerMode', '32'],
		['Start Backup to USB', 'BackuptoUSB', '30'],
		['Stop Backup to USB', 'BackuptoUSB', '31'],
	],
	Recording: [
		['Start Record', 'StartRecord'],
		['Stop Record', 'StopRecord'],
		['Snapshot', 'Snapshot'],
	],
	Layouts: count(12).map((id) => [`Layout ID ${id}`, 'Layout', hex(id)]),
	Backgrounds: [
		['Background Off', 'Background', '0'],
		...count(9).map((id) => [`Background ID ${id}`, 'Background', hex(id)]),
	],
	Overlays: [['Overlay Off', 'Overlay', '0'], ...count(10).map((id) => [`Overlay ID ${id}`, 'Overlay', hex(id)])],
	Scenes: count(10).map((id) => [`Scene ID ${id}`, 'Scene', hex(id)]),
	Macros: count(3).map((id) => [`Macro ${id}`, 'Macro', digit(id)]),
	'Audio Volume': [
		...CHANNELS.flatMap((channel) => volumes(`Audio In ${channel}`, 'AudioVolumeInput', channel)),
		...volumes('Line HDMI Out', 'AudioVolumeOutput', 1),
		...volumes('PGM Out', 'AudioVolumeOutput', 2),
	],
	'Audio Mute': [
		...CHANNELS.flatMap((channel) => [
			[`Mute Audio Input ${channel}`, 'AudioMuteInput', digit(channel), '31'],
			[`Unmute Audio Input ${channel}`, 'AudioMuteInput', digit(channel), '30'],
		]),
		['Mute Line HDMI Audio Out', 'AudioMuteOutput', '31', '31'],
		['Unmute Line HDMI Audio Out', 'AudioMuteOutput', '31', '30'],
		['Mute PGM Audio Out', 'AudioMuteOutput', '32', '31'],
		['Unmute PGM Audio Out', 'AudioMuteOutput', '32', '30'],
	],
	'Audio Types': [
		...CHANNELS.flatMap((channel) =>
			Object.entries({ 'Line In': '31', 'Mic In': '32', 'HDMI In': '33', 'IP Audio': '36' }).map(([type, id]) => [
				`Audio Input ${channel} ${type}`,
				'AudioTypeInput',
				digit(channel),
				id,
			]),
		),
		['Audio Input 1 Follow', 'AudioTypeInput', '31', '3a'],
		['Audio Input 2 Follow', 'AudioTypeInput', '32', '3a'],
		['Audio Input XLR Line', 'AudioTypeInput', '33', '37'],
		['Audio Input XLR Mic', 'AudioTypeInput', '33', '38'],
		['Audio Input 4 USB Audio', 'AudioTypeInput', '34', '39'],
		['Audio Input XLR Stereo', 'XLRInputMode', '30'],
		['Audio Input XLR Mono', 'XLRInputMode', '31'],
		['Audio XLR Power On', 'XLRPowerMode', '33'],
		['Audio XLR Power Off', 'XLRPowerMode', '30'],
		['Audio Output ALL', 'AudioTypeOutput', '31', '31'],
		['Audio Output Line Out PGM', 'AudioTypeOutput', '31', '32'],
		['Audio Output Multiview', 'AudioTypeOutput', '31', '33'],
	],
	'Video Sources': CHANNELS.flatMap((channel) =>
		count(10).map((id) => [`Channel ${channel} Video source ${id}`, 'VideoSourceID', digit(channel), hex(id)]),
	),
	Streams: count(3).flatMap((stream) => [
		[`Start Stream ${stream}`, 'Stream', digit(stream), '2'],
		[`Stop Stream ${stream}`, 'Stream', digit(stream), '1'],
	]),
	'Recall Camera Presets': CHANNELS.flatMap((channel) =>
		count(9).map((id) => [
			`Call Channel ${channel} Camera Preset ${id}`,
			'CameraPresetRecall',
			digit(channel),
			hex(id),
		]),
	),
	'Save Camera Presets': CHANNELS.flatMap((channel) =>
		count(9).map((id) => [`Save Channel ${channel} Camera Preset ${id}`, 'CameraSavePreset', digit(channel), hex(id)]),
	),
	'Move Cameras': [
		...CHANNELS.flatMap((channel) =>
			Object.entries(MOVES).map(([name, id]) => [
				`Move CH${channel} Camera ${name}`,
				'CameraMove',
				id,
				digit(channel),
				'7',
			]),
		),
		...Object.entries(ZOOMS).flatMap(([name, id]) =>
			CHANNELS.map((channel) => [`Channel ${channel} Zoom ${name}`, 'CameraZoom', id, digit(channel), '4']),
		),
	],
}

export function getPresets() {
	const presets = {}
	const structure = Object.entries(SECTIONS).map(([name, list]) => ({
		id: name.replaceAll(' ', ''),
		name,
		definitions: list.map(([label, actionId, val, val2, val3]) => {
			const id = label.replaceAll(' ', '')
			const action = (options) => ({
				actionId,
				options: Object.fromEntries(Object.entries(options).filter(([, value]) => value !== undefined)),
			})
			presets[id] = {
				type: 'simple',
				name: label,
				style: { text: '', size: 18, color: 0xffffff, bgcolor: 0, png64: ICONS[id], pngalignment: 'center:center' },
				steps: [
					{
						down: [action({ val, val2, val3 })],
						// Cameras move until they are told to stop
						up: val3 ? [action({ val: CAMERA_STOP, val2, val3 })] : [],
					},
				],
				feedbacks: [],
			}
			return id
		}),
	}))
	return { structure, presets }
}
