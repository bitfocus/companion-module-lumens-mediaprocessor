const { InstanceBase, InstanceStatus, Regex, runEntrypoint, TCPHelper } = require('@companion-module/base')
const legacyActions = require('./actions.js')
const legacyPresets = require('./presets.js')
const { buildCommand } = require('./protocol.js')

class LumensMediaProcessorInstance extends InstanceBase {
	constructor(internal) {
		super(internal)
		this.socket = undefined
	}

	async init(config) {
		this.config = config
		this.initActions()
		this.initPresets()
		this.initTcp()
	}

	async configUpdated(config) {
		this.config = config
		this.initActions()
		this.initPresets()
		this.initTcp()
	}

	async destroy() {
		if (this.socket) {
			this.socket.destroy()
			this.socket = undefined
		}
	}

	getConfigFields() {
		return [
			{
				type: 'static-text',
				id: 'info',
				label: 'Lumens Media Processor',
				width: 12,
				value: 'Control a Lumens LC200 media processor through its TCP control port.',
			},
			{
				type: 'textinput',
				id: 'host',
				label: 'Processor IP address or hostname',
				width: 8,
				required: true,
				regex: Regex.SOMETHING,
			},
			{
				type: 'number',
				id: 'port',
				label: 'TCP port',
				width: 4,
				default: 5080,
				min: 1,
				max: 65535,
				asInteger: true,
			},
		]
	}

	initTcp() {
		if (this.socket) {
			this.socket.destroy()
			this.socket = undefined
		}

		if (!this.config.host) {
			this.updateStatus(InstanceStatus.BadConfig, 'No processor address configured')
			return
		}

		this.updateStatus(InstanceStatus.Connecting)
		this.socket = new TCPHelper(this.config.host, Number(this.config.port) || 5080)
		this.socket.on('status_change', (status, message) => this.updateStatus(status, message))
		this.socket.on('connect', () => this.updateStatus(InstanceStatus.Ok))
		this.socket.on('error', (error) => this.log('debug', `TCP error: ${error.message}`))
	}

	initActions() {
		const actions = {}
		for (const [id, definition] of Object.entries(legacyActions)) {
			actions[id] = {
				...definition,
				name: definition.label,
				callback: async (action) => this.sendAction(id, action.options),
			}
			delete actions[id].label
		}
		this.setActionDefinitions(actions)
	}

	initPresets() {
		const definitions = {}
		const sectionsByName = new Map()

		for (const [index, preset] of legacyPresets.entries()) {
			const presetId = `legacy_${index}`
			definitions[presetId] = {
				type: 'simple',
				name: preset.label,
				style: {
					text: preset.bank?.text ?? preset.label,
					size: preset.bank?.size ?? 'auto',
					color: Number(preset.bank?.color ?? 0xffffff),
					bgcolor: Number(preset.bank?.bgcolor ?? 0),
					pngalignment: preset.bank?.pngalignment,
					png64: preset.bank?.png64,
				},
				steps: [
					{
						down: (preset.actions ?? []).map((action) => ({ actionId: action.action, options: action.options ?? {} })),
						up: (preset.release_actions ?? []).map((action) => ({
							actionId: action.action,
							options: action.options ?? {},
						})),
					},
				],
				feedbacks: [],
			}

			if (!sectionsByName.has(preset.category)) {
				sectionsByName.set(preset.category, {
					id: `legacy_${sectionsByName.size}`,
					name: preset.category,
					definitions: [],
				})
			}
			sectionsByName.get(preset.category).definitions.push({ id: presetId, name: preset.label, presetId })
		}

		this.setPresetDefinitions([...sectionsByName.values()], definitions)
	}

	sendAction(id, options) {
		const command = buildCommand(id, options)
		if (!command) {
			this.log('warn', `Unsupported Lumens action: ${id}`)
			return
		}
		if (!this.socket) {
			this.log('warn', 'Lumens processor is not connected')
			return
		}

		try {
			this.socket.send(command)
		} catch (error) {
			this.log('warn', `Unable to send ${id}: ${error.message}`)
		}
	}
}

runEntrypoint(LumensMediaProcessorInstance, [])
