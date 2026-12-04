// read-qr.swift — decode a QR image with Apple Vision (verification helper).
// usage: swift read-qr.swift <image>
import Foundation
import Vision
import AppKit

let path = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : ""
guard let img = NSImage(contentsOfFile: path) else { print("cannot open image"); exit(2) }
var rect = NSRect(origin: .zero, size: img.size)
guard let cg = img.cgImage(forProposedRect: &rect, context: nil, hints: nil) else { print("no cgimage"); exit(2) }

let request = VNDetectBarcodesRequest()
request.symbologies = [.qr]
let handler = VNImageRequestHandler(cgImage: cg, options: [:])
try handler.perform([request])
if let result = request.results?.first, let payload = result.payloadStringValue {
    print(payload)
} else {
    print("NO QR FOUND")
    exit(1)
}
