import { REPORT_ID, REQUEST_TIMEOUT } from "./constant";
import { Packet } from "./packet";
import type { ITransport } from "./types";

/**
 * Details of an individual request queued for processing.
 */
interface QueueItem {
    /** The outgoing command packet */
    packet: Packet;
    /** Command timeout in milliseconds */
    timeout: number;
    /** Resolve callback for the Promise */
    resolve: (value: Packet) => void;
    /** Reject callback for the Promise */
    reject: (reason: unknown) => void;
}

/**
 * Callback signature for monitoring byte packets transferred to/from the keyboard.
 */
export type PacketLogCallback = (direction: "sent" | "received", packet: Packet) => void;

/**
 * HIDTransport implements the ITransport interface, managing communication with a WebHID device.
 * Since QMK/VIA protocols are transaction-based (blocking request-response pair), sending
 * multiple reports concurrently can lead to interleaved or lost packets.
 * This class uses a sequential queue to execute requests one at a time.
 */
export class HIDTransport implements ITransport {
    /** The queue of pending transactions */
    private readonly queue: QueueItem[] = [];
    /** Flag showing if a transaction is currently in progress */
    private processing = false;
    /** Optional listener to log raw packet exchanges */
    private onPacketExchange?: PacketLogCallback;

    private readonly device: HIDDevice;

    /**
     * The reportId of the VIA/raw HID collection on this device.
     * We auto-detect this from the device's HID collections.
     */
    private readonly viaReportId: number;

    /**
     * Creates an instance of HIDTransport.
     * Auto-detects the VIA raw HID report ID from the device's collections.
     * 
     * @param {HIDDevice} device - The target opened WebHID device.
     */
    constructor(device: HIDDevice) {
        this.device = device;

        // Auto-detect the correct report ID for the VIA raw HID collection (usagePage 0xFF60)
        let detectedReportId = REPORT_ID;
        for (const collection of device.collections) {
            if (collection.usagePage === 0xFF60) {
                // Find the output report within this collection
                if (collection.outputReports && collection.outputReports.length > 0) {
                    detectedReportId = collection.outputReports[0].reportId ?? REPORT_ID;
                }
                break;
            }
        }
        this.viaReportId = detectedReportId;
        console.log(`[HIDTransport] Using report ID: 0x${this.viaReportId.toString(16).padStart(2, '0')}`);
    }

    /**
     * Registers a callback to be invoked whenever a packet is sent or received.
     * 
     * @param {PacketLogCallback} callback - The logger callback function.
     */
    setPacketExchangeListener(callback: PacketLogCallback): void {
        this.onPacketExchange = callback;
    }

    /**
     * Enqueues a packet request and triggers queue processing.
     * 
     * @param {Packet} packet - The command packet to transmit.
     * @param {number} [timeout=REQUEST_TIMEOUT] - Time in milliseconds to wait for a response.
     * @returns {Promise<Packet>} A promise resolving to the response Packet.
     */
    async request(packet: Packet, timeout: number = REQUEST_TIMEOUT): Promise<Packet> {
        return new Promise<Packet>((resolve, reject) => {
            this.queue.push({ packet, timeout, resolve, reject });
            this.processQueue();
        });
    }

    /**
     * Sequentially processes the queue of pending HID transactions.
     */
    private async processQueue(): Promise<void> {
        if (this.processing || this.queue.length === 0) {
            return;
        }

        this.processing = true;
        const item = this.queue.shift();
        if (!item) {
            this.processing = false;
            return;
        }

        const { packet, timeout, resolve, reject } = item;

        try {
            const response = await this.executeTransaction(packet, timeout);
            resolve(response);
        } catch (error) {
            reject(error);
        } finally {
            this.processing = false;
            // Dequeue next packet in the event loop microtask
            this.processQueue();
        }
    }

    /**
     * Executes a single blocking request-response transaction over WebHID.
     * Filters incoming input reports by reportId to only match VIA/raw HID responses,
     * preventing interference from regular keyboard HID reports (key press/release).
     * 
     * @param {Packet} packet - The command packet.
     * @param {number} timeout - The timeout in milliseconds.
     * @returns {Promise<Packet>} Resolves with response Packet, or rejects on timeout/error.
     */
    private executeTransaction(packet: Packet, timeout: number): Promise<Packet> {
        return new Promise((resolve, reject) => {
            let timer: number | null = null;

            /**
             * Performs cleanup by removing event listeners and clearing the timeout timer.
             */
            const cleanup = () => {
                this.device.removeEventListener("inputreport", onInputReport);
                if (timer !== null) {
                    window.clearTimeout(timer);
                    timer = null;
                }
            };

            /**
             * Event handler for WebHID input report updates.
             * CRITICAL: Filters by reportId so that regular keyboard HID reports
             * (key press/release on usage page 0x01) don't interfere with VIA responses.
             */
            const onInputReport = (event: HIDInputReportEvent) => {
                // FILTER: Only process reports matching the VIA raw HID report ID
                if (event.reportId !== this.viaReportId) {
                    return; // Ignore keyboard HID reports, NKRO, consumer control, etc.
                }

                const response = Packet.from(event.data);
                const expectedCmd = packet.readUInt8(0);
                const receivedCmd = response.readUInt8(0);

                // QMK responds with the matching Command ID in byte 0
                if (receivedCmd === expectedCmd) {
                    cleanup();
                    if (this.onPacketExchange) {
                        this.onPacketExchange("received", response);
                    }
                    resolve(response);
                }
            };

            // Start listening for input reports from the keyboard
            this.device.addEventListener("inputreport", onInputReport);

            // Set the timeout timer
            timer = window.setTimeout(() => {
                cleanup();
                reject(new Error(`WebHID timeout (${timeout}ms) for command 0x${packet.readUInt8(0).toString(16)}`));
            }, timeout);

            // Log packet being sent
            if (this.onPacketExchange) {
                this.onPacketExchange("sent", packet);
            }

            // Write report using the auto-detected VIA report ID
            this.device.sendReport(this.viaReportId, packet.data as BufferSource).catch((error) => {
                cleanup();
                reject(error);
            });
        });
    }
}