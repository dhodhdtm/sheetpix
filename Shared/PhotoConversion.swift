import Foundation
import Photos

enum ConversionProgress: Sendable {
    case rendering(Int, Int)
    case saving

    var title: String {
        switch self {
        case .rendering(let page, let total): return "PDF 변환 중 · \(page)/\(total)페이지"
        case .saving: return "사진 앱에 저장 중…"
        }
    }
}

enum PhotoConversion {
    static func save(
        pdf: URL,
        onProgress: @escaping @MainActor @Sendable (ConversionProgress) -> Void
    ) async throws -> Int {
        let securityAccess = pdf.startAccessingSecurityScopedResource()
        defer {
            if securityAccess {
                pdf.stopAccessingSecurityScopedResource()
            }
        }

        let authorization = await PHPhotoLibrary.requestAuthorization(for: .addOnly)
        guard authorization == .authorized || authorization == .limited else {
            throw PDFConversionError.photosAccessDenied
        }

        let directory = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: false)
        defer { try? FileManager.default.removeItem(at: directory) }

        let images = try await PDFRenderer.render(pdf, into: directory) { page, total in
            await onProgress(.rendering(page, total))
        }

        try Task.checkCancellation()
        await onProgress(.saving)
        do {
            try await PHPhotoLibrary.shared().performChanges {
                for url in images {
                    let options = PHAssetResourceCreationOptions()
                    options.originalFilename = url.lastPathComponent
                    PHAssetCreationRequest.forAsset().addResource(with: .photo, fileURL: url, options: options)
                }
            }
        } catch {
            if PHPhotoLibrary.authorizationStatus(for: .addOnly) == .denied {
                throw PDFConversionError.photosAccessDenied
            }
            throw PDFConversionError.photoSaveFailed
        }
        return images.count
    }
}
