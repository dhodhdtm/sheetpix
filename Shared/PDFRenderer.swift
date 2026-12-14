import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

enum PDFConversionError: LocalizedError {
    case missingFile
    case invalidPDF
    case lockedPDF
    case pageFailed(Int)
    case photosAccessDenied
    case photoSaveFailed

    var errorDescription: String? {
        switch self {
        case .missingFile:
            return "공유된 PDF 파일을 열 수 없어요. 파일 앱에서 PDF를 열고 다시 공유해 주세요."
        case .invalidPDF:
            return "페이지가 있는 PDF 파일을 선택해 주세요."
        case .lockedPDF:
            return "암호로 잠긴 PDF예요. 잠금을 해제한 파일을 다시 공유해 주세요."
        case .pageFailed(let page):
            return "\(page)페이지를 이미지로 만들 수 없어요."
        case .photosAccessDenied:
            return "설정에서 ‘사진에 추가’의 사진 추가 권한을 허용하고 다시 시도해 주세요."
        case .photoSaveFailed:
            return "사진을 저장하지 못했어요. 사진 앱과 기기의 저장 공간을 확인해 주세요."
        }
    }
}

enum PDFRenderer {
    static func render(
        _ source: URL,
        into directory: URL,
        onPageRendered: (Int, Int) async -> Void
    ) async throws -> [URL] {
        guard let document = CGPDFDocument(source as CFURL) else {
            throw PDFConversionError.invalidPDF
        }
        guard !document.isEncrypted || document.isUnlocked else {
            throw PDFConversionError.lockedPDF
        }
        let pageCount = document.numberOfPages
        guard pageCount > 0 else {
            throw PDFConversionError.invalidPDF
        }

        var images = [URL]()
        for index in 1...pageCount {
            try Task.checkCancellation()
            let destination = directory.appendingPathComponent("page-\(index).png")
            try autoreleasepool {
                guard let page = document.page(at: index),
                      writeImage(of: page, to: destination) else {
                    throw PDFConversionError.pageFailed(index)
                }
            }
            images.append(destination)
            await onPageRendered(index, pageCount)
        }
        return images
    }

    private static func writeImage(of page: CGPDFPage, to url: URL) -> Bool {
        let bounds = page.getBoxRect(.cropBox).intersection(page.getBoxRect(.mediaBox))
        let quarterTurn = page.rotationAngle % 180 != 0
        let width = quarterTurn ? bounds.height : bounds.width
        let height = quarterTurn ? bounds.width : bounds.height
        guard width.isFinite, height.isFinite, width > 0, height > 0 else {
            return false
        }

        let scale = min(2, 2048 / max(width, height))
        let pixelWidth = max(1, Int((width * scale).rounded()))
        let pixelHeight = max(1, Int((height * scale).rounded()))
        let canvas = CGRect(x: 0, y: 0, width: pixelWidth, height: pixelHeight)

        guard let colorSpace = CGColorSpace(name: CGColorSpace.sRGB),
              let context = CGContext(
                  data: nil, width: pixelWidth, height: pixelHeight,
                  bitsPerComponent: 8, bytesPerRow: 0, space: colorSpace,
                  bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue
              ) else {
            return false
        }
        context.setFillColor(CGColor(gray: 1, alpha: 1))
        context.fill(canvas)
        context.clip(to: canvas)
        // Core Graphics centers smaller pages without enlarging them. Scale the pixel canvas separately.
        context.scaleBy(x: CGFloat(pixelWidth) / width, y: CGFloat(pixelHeight) / height)
        let pageRect = CGRect(x: 0, y: 0, width: width, height: height)
        context.concatenate(page.getDrawingTransform(.cropBox, rect: pageRect, rotate: 0, preserveAspectRatio: true))
        context.drawPDFPage(page)

        guard let image = context.makeImage(),
              let destination = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil) else {
            return false
        }
        CGImageDestinationAddImage(destination, image, nil)
        return CGImageDestinationFinalize(destination)
    }
}
