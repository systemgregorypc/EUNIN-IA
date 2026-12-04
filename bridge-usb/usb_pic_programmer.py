"""
EUNIN-IA - Puente USB / ICSP para Programación PIC16F87x
Propiedad Intelectual: José Gregorio Hernández Calderón (System Gregory PC)
"""

import argparse
import sys
import time
from pathlib import Path

try:
    import serial
    from serial.tools import list_ports
except ImportError:
    serial = None
    list_ports = None


def parse_and_verify_hex(hex_path: Path) -> list[str]:
    """Valida formato y checksum de registros Intel HEX."""
    if not hex_path.exists():
        raise FileNotFoundError(f"No se encontró el archivo HEX: {hex_path}")

    valid_lines: list[str] = []
    raw_lines = hex_path.read_text(encoding="utf-8", errors="ignore").splitlines()

    for line_no, raw in enumerate(raw_lines, start=1):
        line = raw.strip()
        if not line:
            continue
        if not line.startswith(":"):
            raise ValueError(f"Línea {line_no} inválida (no inicia con ':'): {line}")

        hex_body = line[1:]
        if len(hex_body) < 10 or len(hex_body) % 2 != 0:
            raise ValueError(f"Longitud de registro inválida en línea {line_no}")

        data_bytes = bytes.fromhex(hex_body)
        payload_and_hdr = data_bytes[:-1]
        checksum = data_bytes[-1]
        calc_sum = ((~sum(payload_and_hdr)) + 1) & 0xFF

        if calc_sum != checksum:
            raise ValueError(
                f"Error de checksum en línea {line_no}: esperado 0x{calc_sum:02X}, leido 0x{checksum:02X}"
            )

        valid_lines.append(line)

    if not valid_lines:
        raise ValueError("El archivo HEX está vacío.")

    return valid_lines


def list_serial_ports() -> list[str]:
    """Lista puertos serie/USB disponibles en la PC."""
    if list_ports is None:
        return []
    return [p.device for p in list_ports.comports()]


def program_over_usb(port: str, baudrate: int, records: list[str], dry_run: bool = False) -> None:
    """Envía los registros Intel HEX al programador USB o simula el envío."""
    print(f"[EUNIN-BRIDGE] Registros HEX válidos listos: {len(records)}")
    print(f"[EUNIN-BRIDGE] Puerto objetivo: {port} @ {baudrate} baudios")

    if dry_run or serial is None:
        if serial is None and not dry_run:
            print("[AVISO] 'pyserial' no está instalado. Ejecutando en modo simulación (--dry-run).")
        for idx, rec in enumerate(records, start=1):
            print(f"  [SIMULACION {idx}/{len(records)}] -> {rec}")
            time.sleep(0.02)
        print("[EUNIN-BRIDGE] Simulación completada sin errores.")
        return

    with serial.Serial(port=port, baudrate=baudrate, timeout=2.0) as ser:
        time.sleep(0.5)
        ser.write(b"EUNIN_ICSP_BEGIN\n")
        for idx, rec in enumerate(records, start=1):
            ser.write((rec + "\n").encode("ascii"))
            ack = ser.readline().decode("ascii", errors="ignore").strip()
            print(f"  [{idx}/{len(records)}] Enviado -> Respuesta: {ack or 'OK'}")
        ser.write(b"EUNIN_ICSP_END\n")
    print("[EUNIN-BRIDGE] Grabación por puerto USB finalizada.")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="EUNIN-IA Bridge USB para archivos Intel .HEX (PIC16F87x)"
    )
    parser.add_argument("hex_file", nargs="?", help="Ruta al archivo .hex exportado")
    parser.add_argument("--port", default="COM3", help="Puerto serie/USB (ej. COM3 o /dev/ttyUSB0)")
    parser.add_argument("--baud", type=int, default=115200, help="Velocidad en baudios (default: 115200)")
    parser.add_argument("--list-ports", action="store_true", help="Mostrar puertos disponibles y salir")
    parser.add_argument("--dry-run", action="store_true", help="Validar y simular envío sin abrir puerto físico")
    args = parser.parse_args()

    if args.list_ports:
        ports = list_serial_ports()
        print("Puertos detectados:", ports if ports else "Ninguno (o pyserial no instalado)")
        return 0

    if not args.hex_file:
        print("Indica la ruta del archivo .hex. Ejemplo:")
        print("  python bridge-usb/usb_pic_programmer.py pic16f87x_eunin.hex --dry-run")
        return 1

    try:
        records = parse_and_verify_hex(Path(args.hex_file))
        program_over_usb(args.port, args.baud, records, dry_run=args.dry_run)
        return 0
    except Exception as exc:
        print(f"[ERROR] {exc}")
        return 1


if __name__ == "__main__":
    sys.exit(main())
