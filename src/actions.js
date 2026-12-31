import * as choices from './choices.js'

const OPTION_IDS = ['val', 'val2', 'val3']

/** Name, letters of the command, and the label and choices of each option */
const ACTIONS = {
	PowerOff: ['Power Off', 'PW0'],
	PowerMode: ['Power Mode', 'SR', ['Standby/Wake Up', choices.POWER]],
	BackuptoUSB: ['Backup to USB', 'BU', ['Start / Stop', choices.BACKUP]],
	StartRecord: ['Start Record', 'RC'],
	StopRecord: ['Stop Record', 'SP'],
	AudioVolumeInput: [
		'Audio Volume Input',
		'AVI',
		['Audio Input Channel', choices.CHANNELS],
		['Audio Volume', choices.VOLUMES],
	],
	AudioVolumeOutput: [
		'Audio Volume Output',
		'AVO',
		['Audio Output Channel', choices.OUTPUTS],
		['Audio Volume', choices.VOLUMES],
	],
	AudioMuteInput: ['Audio Mute Input', 'AMI', ['Audio Input Channel', choices.CHANNELS], ['Audio Mute', choices.MUTE]],
	AudioMuteOutput: [
		'Audio Mute Output',
		'AMO',
		['Audio Output Channel', choices.OUTPUTS],
		['Audio Mute', choices.MUTE],
	],
	AudioTypeInput: [
		'Audio Type Input',
		'ATI',
		['Audio Input Channel', choices.CHANNELS],
		['Audio Type', choices.INPUT_TYPES],
	],
	AudioTypeOutput: [
		'Audio Type Output',
		'ATO',
		['Audio Output Channel', choices.OUTPUTS],
		['Audio Type', choices.OUTPUT_TYPES],
	],
	XLRInputMode: ['XLR Input Mode', 'XC', ['XLR Input', choices.XLR_MODES]],
	XLRPowerMode: ['XLR Power Mode', 'XP', ['XLR Power', choices.XLR_POWER]],
	VideoSourceID: [
		'Video Source ID',
		'CH',
		['Video Input Channel', choices.CHANNELS],
		['Video source ID', choices.SOURCES],
	],
	Snapshot: ['Snapshot', 'SS'],
	Layout: ['Layout', 'LO', ['Layout', choices.LAYOUTS]],
	Background: ['Background', 'BG', ['Background ID (0: off)', choices.BACKGROUNDS]],
	Overlay: ['Overlay', 'OL', ['Overlay ID (0: off)', choices.OVERLAYS]],
	Scene: ['Scene', 'TE', ['Scene ID', choices.SCENES]],
	Macro: ['Macro', 'MC', ['Macro ID', choices.MACROS]],
	Stream: ['Stream Control', 'SC', ['Stream ID', choices.STREAMS], ['Stream Action', choices.STREAM_ACTIONS]],
	CameraPresetRecall: [
		'Camera Preset Recall',
		'CP',
		['Camera Channel', choices.CHANNELS],
		['Camera Preset ID', choices.CAMERA_PRESETS],
	],
	CameraSavePreset: [
		'Camera Save Preset',
		'CS',
		['Camera Channel', choices.CHANNELS],
		['Camera Preset ID', choices.CAMERA_PRESETS],
	],
	CameraMove: [
		'Camera Move',
		'CM',
		['Camera Moving Actions', choices.MOVES],
		['Camera Channel', choices.CHANNELS],
		['Camera Move Speed', choices.MOVE_SPEEDS],
	],
	CameraZoom: [
		'Camera Zoom',
		'CZ',
		['Camera Zoom Actions', choices.ZOOMS],
		['Camera Channel', choices.CHANNELS],
		['Camera Zoom Speed', choices.ZOOM_SPEEDS],
	],
}

export function getActions(instance) {
	return Object.fromEntries(
		Object.entries(ACTIONS).map(([id, [name, command, ...options]]) => [
			id,
			{
				name,
				options: options.map(([label, list], i) => ({
					type: 'dropdown',
					id: OPTION_IDS[i],
					label,
					default: list[0].id,
					choices: list,
				})),
				callback: ({ options: values }) =>
					instance.device?.send(
						command,
						options.map((_, i) => parseInt(values[OPTION_IDS[i]], 16)),
					),
			},
		]),
	)
}
