from pymodbus.client import ModbusSerialClient
import time

port = "COM11"
baudrates = [9600, 4800, 19200]
slave_ids_to_test = [1, 2, 3, 4, 44, 255]

print("Starting Modbus Sensor Diagnostic...")

for baud in baudrates:
    print(f"\n--- Testing Baudrate: {baud} ---")
    client = ModbusSerialClient(
        port=port,
        baudrate=baud,
        bytesize=8,
        parity='N',
        stopbits=1,
        timeout=1
    )
    if not client.connect():
        print(f"Failed to connect to {port}")
        continue
    
    for slave in slave_ids_to_test:
        # print(f"  Testing Slave ID {slave}...")
        try:
            result = client.read_holding_registers(address=0, count=7, slave=slave)
            if result and not result.isError():
                print(f"  >> SUCCESS! Sensor responded at Baudrate={baud}, Slave ID={slave}")
                print(f"  >> Data received: {result.registers}")
                client.close()
                exit(0)
        except Exception as e:
            pass # ignore timeouts and move to next
            
    client.close()
    time.sleep(0.5)

print("\nCould not find the sensor on any common configuration.")
print("Please check wiring and power.")
