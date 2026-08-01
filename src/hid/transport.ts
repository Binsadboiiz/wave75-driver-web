import { REPORT_ID, REQUEST_TIMEOUT } from "./constant";
import { getDevice } from "./device";
import { Packet } from "./packet";

/**
 * Sends a request packet to the HID device and waits for the incoming response report.
 *
 * @param {Packet} packet - The outgoing command packet.
 * @param {number} [timeout=REQUEST_TIMEOUT] - Maximum time in ms to wait for response before timing out.
 * @returns {Promise<Packet>} Resolves with the received response Packet.
 */
export async function request(packet: Packet, timeout: number = REQUEST_TIMEOUT): Promise<Packet> {
    const device = getDevice();

    return new Promise((resolve, reject) => {
        let timer: number | null = null;

        /**
         * Cleans up event listeners and pending timeouts.
         */
        const cleanup = () => {
            device.removeEventListener("inputreport", onInputReport);
            if (timer !== null) {
                window.clearTimeout(timer);
                timer = null;
            }
        };

        /**
         * Event listener callback for incoming HID input reports.
         */
        const onInputReport = (event: HIDInputReportEvent) => {
            // Convert incoming DataView to Packet preserving byte offset
            const response = Packet.from(event.data);

            const expectedCmd = packet.readUInt8(0);
            const receivedCmd = response.readUInt8(0);

            // Verify that response command byte matches sent command byte
            if (receivedCmd === expectedCmd) {
                cleanup();
                resolve(response);
            }
        };

        // Attach listener for incoming reports
        device.addEventListener("inputreport", onInputReport);

        // Set timeout timer
        timer = window.setTimeout(() => {
            cleanup();
            reject(new Error(`Request timeout (${timeout}ms) for VIA command 0x${packet.readUInt8(0).toString(16)}`));
        }, timeout);

        // Send the output report to the keyboard
        device.sendReport(REPORT_ID, packet.data as BufferSource).catch((error) => {
            cleanup();
            reject(error);
        });
    });
}