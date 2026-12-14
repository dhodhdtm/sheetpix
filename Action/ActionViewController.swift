import SwiftUI
import UIKit
import UniformTypeIdentifiers

final class ActionViewController: UIViewController {
    private let status = ActionStatus()
    private var hasStarted = false

    override func viewDidLoad() {
        super.viewDidLoad()
        let host = UIHostingController(rootView: ActionView(status: status) { [weak self] in
            self?.finish()
        })
        addChild(host)
        host.view.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(host.view)
        NSLayoutConstraint.activate([
            host.view.topAnchor.constraint(equalTo: view.topAnchor),
            host.view.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            host.view.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            host.view.trailingAnchor.constraint(equalTo: view.trailingAnchor)
        ])
        host.didMove(toParent: self)
        preferredContentSize = CGSize(width: 360, height: 300)
        isModalInPresentation = true
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        guard !hasStarted else { return }
        hasStarted = true

        Task {
            do {
                let pdf = try await copySharedPDF()
                defer { try? FileManager.default.removeItem(at: pdf.deletingLastPathComponent()) }

                let count = try await PhotoConversion.save(pdf: pdf) { [status] progress in
                    status.title = progress.title
                }
                status.title = "사진 \(count)장 저장 완료"
                status.activity = .saved
                UINotificationFeedbackGenerator().notificationOccurred(.success)
            } catch {
                status.title = error.localizedDescription
                status.activity = .failed
                return
            }
            try? await Task.sleep(nanoseconds: 1_200_000_000)
            finish()
        }
    }

    private func copySharedPDF() async throws -> URL {
        let items = extensionContext?.inputItems.compactMap { $0 as? NSExtensionItem } ?? []
        let providers = items.flatMap { $0.attachments ?? [] }
        let pdfType = UTType.pdf.identifier
        guard let provider = providers.first(where: { $0.hasItemConformingToTypeIdentifier(pdfType) }) else {
            throw PDFConversionError.missingFile
        }

        return try await withCheckedThrowingContinuation { continuation in
            _ = provider.loadFileRepresentation(forTypeIdentifier: pdfType) { url, _ in
                guard let url else {
                    continuation.resume(throwing: PDFConversionError.missingFile)
                    return
                }
                let directory = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
                let copy = directory.appendingPathComponent("source.pdf")
                do {
                    try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: false)
                    // The provider can remove its temporary file as soon as this callback returns.
                    try FileManager.default.copyItem(at: url, to: copy)
                    continuation.resume(returning: copy)
                } catch {
                    try? FileManager.default.removeItem(at: directory)
                    continuation.resume(throwing: PDFConversionError.missingFile)
                }
            }
        }
    }

    private func finish() {
        extensionContext?.completeRequest(returningItems: nil)
    }
}

@MainActor
private final class ActionStatus: ObservableObject {
    enum Activity { case working, saved, failed }

    @Published var title = "PDF 여는 중…"
    @Published var activity = Activity.working
}

private struct ActionView: View {
    @ObservedObject var status: ActionStatus
    let onClose: () -> Void

    var body: some View {
        VStack(spacing: 22) {
            switch status.activity {
            case .working:
                ProgressView().controlSize(.large)
            case .saved:
                Image(systemName: "checkmark.circle.fill")
                    .foregroundStyle(.green)
                    .font(.largeTitle)
                    .accessibilityHidden(true)
            case .failed:
                Image(systemName: "exclamationmark.circle")
                    .font(.largeTitle)
                    .accessibilityHidden(true)
            }
            Text(status.title)
                .font(.headline)
                .multilineTextAlignment(.center)

            if status.activity == .failed {
                Button("닫기", action: onClose)
                    .buttonStyle(.borderedProminent)
            }
        }
        .padding(28)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color(uiColor: .systemBackground))
    }
}
