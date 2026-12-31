import { InstanceStatus, TCPHelper } from '@companion-module/base'

const PACKET_SIZE = 32

export class MediaProcessor {
	#tcp
	#events

	/**
	 * @param {{ host: string, port: number }} options
	 * @param {{ onStatus: Function, onLog: Function }} events
	 */
	constructor({ host, port }, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the media processor')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#tcp = new TCPHelper(host, port)
		this.#tcp.on('status_change', (status, message) => events.onStatus(status, message))
		this.#tcp.on('error', (err) => events.onLog('debug', `Network error: ${err.message}`))
	}

	destroy() {
		this.#tcp?.destroy()
	}

	/**
	 * @param {string} command letters of the command
	 * @param {number[]} values one byte each
	 */
	send(command, values) {
		if (!this.#tcp?.isConnected) {
			this.#events.onLog('warn', 'Not connected, so the command was not sent')
			return
		}
		const packet = buildPacket(command, values)
		this.#events.onLog('debug', `Sending: ${packet.toString('hex')}`)
		this.#tcp.sendAsync(packet).catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
	}
}

/** Packets are always filled up with zeros to the same size */
export function buildPacket(command, values) {
	const body = [0x01, ...Buffer.from(`s${command}`, 'latin1'), ...values]
	const packet = Buffer.alloc(PACKET_SIZE)
	packet.set([0x55, 0xf0, body.length, ...body, 0x0d])
	return packet
}
