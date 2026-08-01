import { useEffect, useState } from "react";
import { useKeyboard } from "./hooks/useKeyboard";
import { getFirmwareInfo } from "./hid";
import { GetProtocolVersion, type ProtocolVersion } from "./protocol/via";

/**
 * Main Application component for PMO Wave75 Keyboard Driver.
 */
function App() {
  const { connected, device, connect, disconnect } = useKeyboard();
  const info = getFirmwareInfo();

  const [protocolVersion, setProtocolVersion] = useState<ProtocolVersion | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Log existing paired HID devices when component mounts
  useEffect(() => {
    if ("hid" in navigator) {
      navigator.hid.getDevices().then((devices) => {
        if (devices.length > 0) {
          console.log("Previously paired HID device:", devices[0]);
        }
      });
    }
  }, []);

  /**
   * Tests the VIA Protocol by fetching the Protocol Version from the keyboard.
   */
  async function handleTestProtocol() {
    setLoading(true);
    setErrorMsg(null);
    try {
      const version = await GetProtocolVersion();
      console.log("VIA Protocol Version object:", version);
      setProtocolVersion(version);
    } catch (err) {
      console.error("Failed to get VIA protocol version:", err);
      setErrorMsg(err instanceof Error ? err.message : "Failed to get protocol version");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div style={{ padding: 40 }}>
        <h2>PMO WAVE75 DRIVER</h2>
        <p>Status: {connected ? "Connected" : "Disconnected"}</p>

        {device && (
          <div>
            <p>Product: {device.productName}</p>
            <p>Vendor ID: {device.vendorId}</p>
            <p>Product ID: {device.productId}</p>
          </div>
        )}

        {!connected ? (
          <button onClick={connect}>Connect</button>
        ) : (
          <button onClick={disconnect}>Disconnect</button>
        )}
      </div>

      {info && (
        <div style={{ paddingLeft: 40 }}>
          <h2>Firmware Info</h2>
          <p>Vendor ID: {info.vendorId}</p>
          <p>Name: {info.productName}</p>
          <p>Manufacturer: {info.manufacturerName}</p>
          <p>Serial Number: {info.serialNumber}</p>
          <p>
            Collections:{" "}
            {info.collections
              .map((col: HIDCollectionInfo) => `Usage Page: ${col.usagePage}, Usage: ${col.usage}`)
              .join(" | ")}
          </p>
        </div>
      )}

      {connected && (
        <div style={{ paddingLeft: 40, marginTop: 20 }}>
          <h2>VIA Protocol Test</h2>
          <button onClick={handleTestProtocol} disabled={loading}>
            {loading ? "Reading..." : "Test VIA Protocol"}
          </button>

          {protocolVersion && (
            <div style={{ marginTop: 10, color: "green" }}>
              <p><strong>Protocol Version:</strong> v{protocolVersion.major}.{protocolVersion.minor} (Raw: {protocolVersion.raw})</p>
              {protocolVersion.bytes && (
                <p>
                  <strong>Raw Response Bytes (First 16 bytes):</strong>{" "}
                  <code>
                    {protocolVersion.bytes
                      .slice(0, 16)
                      .map((b) => "0x" + b.toString(16).padStart(2, "0"))
                      .join(" ")}
                  </code>
                </p>
              )}
            </div>
          )}

          {errorMsg && (
            <div style={{ marginTop: 10, color: "red" }}>
              <p><strong>Error:</strong> {errorMsg}</p>
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default App;
