import { DEFAULT_PORT } from './config.js'

/** Choices with a letter that were saved in upper case, and still are */
const UPPER_CASE = { 4: { c: '4C', f: '4F' } }

function toChoiceId(action, optionId, value) {
	const id = parseInt(value, 16).toString(16)
	const isDirection = ['CameraMove', 'CameraZoom'].includes(action) && optionId === 'val'
	return (isDirection && UPPER_CASE[id[0]]?.[id[1]]) || id
}

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: the port was text, and the presets wrote some options differently from the actions, like 0A instead of a
	(_context, { config, actions }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		if (config) {
			config.port = Number(config.port) || DEFAULT_PORT
			result.updatedConfig = config
		}
		for (const action of actions) {
			let changed = false
			for (const [id, option] of Object.entries(action.options)) {
				if (option.isExpression || Number.isNaN(parseInt(option.value, 16))) continue
				const value = toChoiceId(action.actionId, id, option.value)
				if (value === option.value) continue
				option.value = value
				changed = true
			}
			if (changed) result.updatedActions.push(action)
		}
		return result
	},
]
