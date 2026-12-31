import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getActions } from '../src/actions.js'
import { getPresets } from '../src/presets.js'
import { buildPacket } from '../src/processor.js'
import { UpgradeScripts } from '../src/upgrades.js'

const value = (v) => ({ isExpression: false, value: v })

test('packets have their length and are filled up', () => {
	const packet = buildPacket('AVI', [0x31, 0x4b])
	assert.equal(packet.length, 32)
	assert.equal(packet.toString('hex').replace(/(00)+$/, ''), '55f007017341564931' + '4b0d')
})

test('presets use existing choices and have an icon', () => {
	const actions = getActions({})
	for (const { name, style, steps } of Object.values(getPresets().presets)) {
		assert.ok(style.png64, name)
		for (const { actionId, options } of [...steps[0].down, ...steps[0].up]) {
			assert.equal(Object.keys(options).length, actions[actionId].options.length, name)
			for (const { id, choices } of actions[actionId].options)
				assert.ok(
					choices.some((choice) => choice.id === options[id]),
					`${name}: ${id}`,
				)
		}
	}
})

test('options from older presets become choices', () => {
	const actions = [
		{ actionId: 'Layout', options: { val: value('0A') } },
		{ actionId: 'AudioVolumeInput', options: { val: value('31'), val2: value('4B') } },
		{ actionId: 'VideoSourceID', options: { val: value('31'), val2: value('4C') } },
		{ actionId: 'CameraMove', options: { val: value('4C'), val2: value('31'), val3: value('7') } },
	]
	const { updatedActions } = UpgradeScripts[0]({ currentConfig: {} }, { config: null, actions })
	assert.deepEqual(
		updatedActions.map(({ options }) => (options.val2 ?? options.val).value),
		['a', '4b', '4c'],
	)
	assert.equal(actions[3].options.val.value, '4C')
})
