import { generateEslintConfig } from '@companion-module/tools/eslint/config.mjs'

const config = await generateEslintConfig({ enableTypescript: false })

export default [
	{
		ignores: ['actions.js', 'presets.js', 'icons.js'],
	},
	...config,
]
