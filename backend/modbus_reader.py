"""
Modbus Reader for 7-in-1 NPK Soil Sensor
Reads: Moisture, Temperature, EC, pH, Nitrogen, Phosphorus, Potassium
via RS485 serial (Modbus RTU)
"""

from pymodbus.client import ModbusSerialClient
import threading
import time


class ModbusReader:
    # Register order (0-6): Moisture, Temperature, EC, pH, N, P, K
    REGISTER_MAP = [
        {'name': 'moisture',     'unit': '%',    'scale': 0.1, 'label': 'Moisture'},
        {'name': 'temperature',  'unit': '°C',   'scale': 0.1, 'label': 'Temperature'},
        {'name': 'ec',           'unit': 'µS/cm','scale': 1,   'label': 'Electrical Conductivity'},
        {'name': 'ph',           'unit': '',     'scale': 0.1, 'label': 'pH'},
        {'name': 'nitrogen',     'unit': 'mg/kg','scale': 1,   'label': 'Nitrogen (N)'},
        {'name': 'phosphorus',   'unit': 'mg/kg','scale': 1,   'label': 'Phosphorus (P)'},
        {'name': 'potassium',    'unit': 'mg/kg','scale': 1,   'label': 'Potassium (K)'},
    ]

    def __init__(self, port='COM3', slave_id=44, baudrate=9600,
                 bytesize=8, parity='N', stopbits=1,
                 start_register=0, num_registers=7):
        self.port = port
        self.slave_id = slave_id
        self.start_register = start_register
        self.num_registers = num_registers

        self.client = ModbusSerialClient(
            port=port,
            baudrate=baudrate,
            bytesize=bytesize,
            parity=parity,
            stopbits=stopbits,
            timeout=3
        )

        self._last_reading = None
        self._last_read_time = None
        self._connected = False
        self._error = None
        self._lock = threading.Lock()

        # Background polling
        self._poll_thread = None
        self._running = False

    def connect(self):
        """Establish connection to the Modbus device."""
        try:
            result = self.client.connect()
            if result:
                self._connected = True
                self._error = None
                print(f"[Modbus] Connected to sensor on {self.port} (slave {self.slave_id})")
            else:
                self._connected = False
                self._error = f"Failed to connect to {self.port}"
                print(f"[Modbus] {self._error}")
            return result
        except Exception as e:
            self._connected = False
            self._error = str(e)
            print(f"[Modbus] Connection error: {e}")
            return False

    def disconnect(self):
        """Close the Modbus connection."""
        self._running = False
        if self._poll_thread:
            self._poll_thread.join(timeout=5)
        self.client.close()
        self._connected = False
        print("[Modbus] Disconnected")

    def read_sensor(self):
        """Read all 7 registers from the sensor and return parsed data."""
        if not self._connected:
            if not self.connect():
                return None

        try:
            result = self.client.read_holding_registers(
                address=self.start_register,
                count=self.num_registers,
                slave=self.slave_id
            )

            if result.isError():
                self._error = f"Modbus read error: {result}"
                print(f"[Modbus] {self._error}")
                return None

            raw_values = result.registers
            parsed = {}

            for i, reg_info in enumerate(self.REGISTER_MAP[:self.num_registers]):
                raw = raw_values[i]
                scaled = raw * reg_info['scale']
                parsed[reg_info['name']] = {
                    'value': round(scaled, 2),
                    'raw': raw,
                    'unit': reg_info['unit'],
                    'label': reg_info['label']
                }

            with self._lock:
                self._last_reading = parsed
                self._last_read_time = time.time()
                self._error = None

            return parsed

        except Exception as e:
            self._error = str(e)
            self._connected = False
            print(f"[Modbus] Read error: {e}")
            return None

    def start_polling(self, interval=2):
        """Start background polling thread."""
        self._running = True
        self._poll_thread = threading.Thread(
            target=self._poll_loop,
            args=(interval,),
            daemon=True
        )
        self._poll_thread.start()
        print(f"[Modbus] Polling started (every {interval}s)")

    def _poll_loop(self, interval):
        """Background loop that reads sensor data at regular intervals."""
        while self._running:
            self.read_sensor()
            time.sleep(interval)

    def get_latest(self):
        """Return the most recent sensor reading (thread-safe)."""
        with self._lock:
            if self._last_reading is None:
                return {
                    'connected': self._connected,
                    'error': self._error or 'No readings yet',
                    'data': None,
                    'timestamp': None
                }
            return {
                'connected': self._connected,
                'error': self._error,
                'data': self._last_reading,
                'timestamp': self._last_read_time
            }

    def get_prediction_values(self):
        """
        Extract the values needed for crop prediction from the latest reading.
        Returns dict with ph, moisture, nitrogen, phosphorus, potassium or None.
        """
        with self._lock:
            if self._last_reading is None:
                return None
            return {
                'ph': self._last_reading['ph']['value'],
                'moisture': self._last_reading['moisture']['value'],
                'nitrogen': self._last_reading['nitrogen']['value'],
                'phosphorus': self._last_reading['phosphorus']['value'],
                'potassium': self._last_reading['potassium']['value'],
                'temperature': self._last_reading['temperature']['value'],
                'ec': self._last_reading['ec']['value'],
            }
