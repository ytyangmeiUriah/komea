// make-qr.swift — native macOS QR generator (CoreImage), no dependencies.
// usage: swift make-qr.swift <text-or-url> <out.png> [correction L|M|Q|H]
import Foundation
import CoreImage
import AppKit

let args = CommandLine.arguments
guard args.count >= 3 else {
    FileHandle.standardError.write("usage: make-qr.swift <text-or-url> <out.png> [L|M|Q|H]\n".data(using: .utf8)!)
    exit(2)
}
let message = args[1]
let outPath = args[2]
let level = args.count > 3 ? args[3].uppercased() : "H"

guard let data = message.data(using: .isoLatin1) else {
    FileHandle.standardError.write("message is not ISO Latin-1 encodable\n".data(using: .utf8)!)
    exit(2)
}

let filter = CIFilter(name: "CIQRCodeGenerator")!
filter.setValue(data, forKey: "inputMessage")
filter.setValue(level, forKey: "inputCorrectionLevel")

guard let output = filter.outputImage else {
    FileHandle.standardError.write("QR generation failed\n".data(using: .utf8)!)
    exit(3)
}

// Keep one pixel per module; colour/padding is handled downstream by ImageMagick.
let ctx = CIContext(options: [.useSoftwareRenderer: false])
guard let cg = ctx.createCGImage(output, from: output.extent) else {
    FileHandle.standardError.write("CGImage creation failed\n".data(using: .utf8)!)
    exit(3)
}
let rep = NSBitmapImageRep(cgImage: cg)
guard let png = rep.representation(using: .png, properties: [:]) else {
    FileHandle.standardError.write("PNG encode failed\n".data(using: .utf8)!)
    exit(3)
}
try png.write(to: URL(fileURLWithPath: outPath))
print("wrote \(outPath) — \(Int(output.extent.width))x\(Int(output.extent.height)) modules, EC \(level)")
