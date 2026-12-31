import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { DEFAULT_PORT, getConfigFields } from './config.js'
import { getPresets } from './presets.js'
import { MediaProcessor } from './processor.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class LumensInstance extends InstanceBase {
	/** @type {MediaProcessor | undefined} */
	device

	async init(config) {
		this.setActionDefinitions(getActions(this))
		const { structure, presets } = getPresets()
		this.setPresetDefinitions(structure, presets)
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.device = new MediaProcessor(
			{ host: config.host, port: config.port || DEFAULT_PORT },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
			},
		)
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
