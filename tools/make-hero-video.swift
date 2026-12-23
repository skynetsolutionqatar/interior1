// Renders videos/hero.mp4 from site images: slow zooms with crossfades, seamless loop.
// Run from the project folder:  swift tools/make-hero-video.swift
import AVFoundation
import AppKit

let names = ["hero-living-room", "penthouse", "villa-tour", "kerala-home"]
let width = 1280, height = 720, fps = 30
let slot = 5.0, fade = 1.0
let total = slot * Double(names.count)

let images: [CGImage] = names.map { name in
    guard let img = NSImage(contentsOfFile: "images/\(name).jpg"),
          let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil)
    else { fatalError("missing images/\(name).jpg") }
    return cg
}

let url = URL(fileURLWithPath: "videos/hero.mp4")
try? FileManager.default.removeItem(at: url)
let writer = try AVAssetWriter(outputURL: url, fileType: .mp4)
writer.shouldOptimizeForNetworkUse = true
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: width, AVVideoHeightKey: height,
    AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: 2_500_000,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
    ],
])
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32ARGB,
    kCVPixelBufferWidthKey as String: width, kCVPixelBufferHeightKey as String: height,
])
writer.add(input)
guard writer.startWriting() else { fatalError("\(writer.error!)") }
writer.startSession(atSourceTime: .zero)

// Image i is on screen from one fade before its slot until the slot ends.
func draw(_ i: Int, at t: Double, alpha: Double, in ctx: CGContext) {
    let age = (t - (Double(i) * slot - fade) + total).truncatingRemainder(dividingBy: total)
    let p = age / (slot + fade)
    let zoom = i % 2 == 0 ? 1.02 + 0.10 * p : 1.12 - 0.10 * p
    let img = images[i]
    let cover = max(Double(width) / Double(img.width), Double(height) / Double(img.height)) * zoom
    let w = Double(img.width) * cover, h = Double(img.height) * cover
    let drift = (p - 0.5) * (i % 2 == 0 ? 1 : -1) * (w - Double(width)) * 0.5
    ctx.setAlpha(alpha)
    ctx.draw(img, in: CGRect(x: (Double(width) - w) / 2 + drift, y: (Double(height) - h) / 2, width: w, height: h))
}

for frame in 0..<Int(total) * fps {
    while !input.isReadyForMoreMediaData { Thread.sleep(forTimeInterval: 0.005) }
    var buffer: CVPixelBuffer?
    CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buffer)
    let pb = buffer!
    CVPixelBufferLockBaseAddress(pb, [])
    let ctx = CGContext(data: CVPixelBufferGetBaseAddress(pb), width: width, height: height,
                        bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(pb),
                        space: CGColorSpace(name: CGColorSpace.sRGB)!,
                        bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue)!
    ctx.interpolationQuality = .high
    let t = Double(frame) / Double(fps)
    let i = Int(t / slot) % names.count
    let local = t - Double(Int(t / slot)) * slot
    draw(i, at: t, alpha: 1, in: ctx)
    if local > slot - fade {
        draw((i + 1) % names.count, at: t, alpha: (local - (slot - fade)) / fade, in: ctx)
    }
    CVPixelBufferUnlockBaseAddress(pb, [])
    adaptor.append(pb, withPresentationTime: CMTime(value: CMTimeValue(frame), timescale: CMTimeScale(fps)))
}
input.markAsFinished()
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()
guard writer.status == .completed else { fatalError("\(writer.error!)") }
print("wrote \(url.path)")
